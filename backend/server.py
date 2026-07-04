from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Literal, Optional
import csv
import io
import os
import uuid

import bcrypt
import jwt
from bson import ObjectId
from dotenv import load_dotenv
from fastapi import APIRouter, Depends, FastAPI, File, HTTPException, Request, Response, UploadFile
from fastapi.responses import FileResponse, StreamingResponse
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, EmailStr, Field
from starlette.middleware.cors import CORSMiddleware

ROOT_DIR = Path(__file__).parent
UPLOAD_DIR = ROOT_DIR / "uploads"
UPLOAD_DIR.mkdir(exist_ok=True)
load_dotenv(ROOT_DIR / ".env")

MONGO_URL = os.getenv("MONGO_URL", "mongodb://localhost:27017")
DB_NAME = os.getenv("DB_NAME", "expenseflow")
JWT_SECRET = os.getenv("JWT_SECRET", "dev-only-change-me")
JWT_ALG = "HS256"
ADMIN_EMAIL = os.getenv("ADMIN_EMAIL", "admin@expenseflow.com")
ADMIN_PASSWORD = os.getenv("ADMIN_PASSWORD", "Admin@123")

client = AsyncIOMotorClient(MONGO_URL)
db = client[DB_NAME]

app = FastAPI(title="ExpenseFlow API")
api = APIRouter(prefix="/api")

ROLES = ["employee", "manager", "senior_manager", "finance", "admin"]


class RegisterIn(BaseModel):
    email: EmailStr
    password: str = Field(min_length=6)
    name: str
    role: Literal["employee", "manager", "senior_manager", "finance", "admin"] = "employee"
    department: str = ""
    manager_id: Optional[str] = None


class LoginIn(BaseModel):
    email: EmailStr
    password: str


class UserUpdate(BaseModel):
    name: Optional[str] = None
    role: Optional[Literal["employee", "manager", "senior_manager", "finance", "admin"]] = None
    department: Optional[str] = None
    manager_id: Optional[str] = None


class ClaimCreate(BaseModel):
    title: str
    category: str
    amount: float = Field(gt=0)
    currency: str = "USD"
    expense_date: str
    description: str = ""
    receipt_path: Optional[str] = None
    receipt_filename: Optional[str] = None


class ActionIn(BaseModel):
    comment: str = ""


def oid(value: str) -> ObjectId:
    if not ObjectId.is_valid(value):
        raise HTTPException(400, "Invalid id")
    return ObjectId(value)


def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()


def verify_password(password: str, hashed: str) -> bool:
    try:
        return bcrypt.checkpw(password.encode(), hashed.encode())
    except Exception:
        return False


def make_token(user: dict) -> str:
    return jwt.encode(
        {
            "sub": str(user["_id"]),
            "email": user["email"],
            "type": "access",
            "exp": datetime.now(timezone.utc) + timedelta(hours=24),
        },
        JWT_SECRET,
        algorithm=JWT_ALG,
    )


def clean_user(user: dict) -> dict:
    return {
        "id": str(user["_id"]),
        "email": user["email"],
        "name": user["name"],
        "role": user["role"],
        "department": user.get("department", ""),
        "manager_id": user.get("manager_id"),
        "created_at": user.get("created_at"),
    }


async def get_current_user(request: Request) -> dict:
    token = None
    auth = request.headers.get("Authorization", "")
    if auth.startswith("Bearer "):
        token = auth[7:]
    if not token:
        token = request.cookies.get("access_token")
    if not token:
        raise HTTPException(401, "Not authenticated")
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALG])
    except jwt.ExpiredSignatureError:
        raise HTTPException(401, "Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(401, "Invalid token")
    user = await db.users.find_one({"_id": oid(payload["sub"])})
    if not user:
        raise HTTPException(401, "User not found")
    return user


def require_role(*allowed):
    async def check(user: dict = Depends(get_current_user)) -> dict:
        if user["role"] not in allowed:
            raise HTTPException(403, "Insufficient permissions")
        return user

    return check


def claim_to_dict(claim: dict) -> dict:
    return {
        "id": str(claim["_id"]),
        "title": claim["title"],
        "category": claim["category"],
        "amount": claim["amount"],
        "currency": claim.get("currency", "USD"),
        "expense_date": claim["expense_date"],
        "description": claim.get("description", ""),
        "receipt_path": claim.get("receipt_path"),
        "receipt_filename": claim.get("receipt_filename"),
        "submitter_id": claim["submitter_id"],
        "submitter_name": claim.get("submitter_name", ""),
        "submitter_role": claim.get("submitter_role", ""),
        "submitter_department": claim.get("submitter_department", ""),
        "approvals": claim.get("approvals", []),
        "current_step": claim.get("current_step", 0),
        "status": claim["status"],
        "created_at": claim["created_at"],
        "updated_at": claim.get("updated_at"),
    }


async def build_approval_chain(submitter: dict) -> list[dict]:
    chain = []
    visited = set()
    current = submitter
    while current.get("manager_id") and str(current["_id"]) not in visited:
        visited.add(str(current["_id"]))
        manager = await db.users.find_one({"_id": oid(current["manager_id"])})
        if not manager:
            break
        chain.append(
            {
                "approver_id": str(manager["_id"]),
                "approver_name": manager["name"],
                "approver_role": manager["role"],
                "status": "pending",
                "comment": "",
                "action_at": None,
            }
        )
        current = manager
        if manager["role"] in ("senior_manager", "admin"):
            break
    finance = await db.users.find_one({"role": "finance"})
    if finance and str(finance["_id"]) != str(submitter["_id"]):
        chain.append(
            {
                "approver_id": str(finance["_id"]),
                "approver_name": finance["name"],
                "approver_role": "finance",
                "status": "pending",
                "comment": "",
                "action_at": None,
                "is_reimbursement": True,
            }
        )
    return chain


@api.get("/")
async def root():
    return {"app": "ExpenseFlow", "status": "ok"}


@api.post("/auth/login")
async def login(payload: LoginIn, response: Response):
    user = await db.users.find_one({"email": payload.email.lower().strip()})
    if not user or not verify_password(payload.password, user["password_hash"]):
        raise HTTPException(401, "Invalid email or password")
    token = make_token(user)
    response.set_cookie("access_token", token, httponly=True, samesite="lax", max_age=86400)
    return {"user": clean_user(user), "access_token": token}


@api.post("/auth/logout")
async def logout(response: Response):
    response.delete_cookie("access_token")
    return {"ok": True}


@api.get("/auth/me")
async def me(user: dict = Depends(get_current_user)):
    return clean_user(user)


@api.get("/users")
async def users(_: dict = Depends(get_current_user)):
    rows = await db.users.find({}, {"password_hash": 0}).sort("role", 1).to_list(1000)
    return [clean_user(row) for row in rows]


@api.post("/users")
async def create_user(payload: RegisterIn, _: dict = Depends(require_role("admin"))):
    email = payload.email.lower().strip()
    if await db.users.find_one({"email": email}):
        raise HTTPException(400, "Email already exists")
    doc = payload.model_dump()
    doc["email"] = email
    doc["password_hash"] = hash_password(doc.pop("password"))
    doc["created_at"] = datetime.now(timezone.utc).isoformat()
    result = await db.users.insert_one(doc)
    doc["_id"] = result.inserted_id
    return clean_user(doc)


@api.patch("/users/{user_id}")
async def update_user(user_id: str, payload: UserUpdate, _: dict = Depends(require_role("admin"))):
    update = {k: v for k, v in payload.model_dump().items() if v is not None}
    if update:
        await db.users.update_one({"_id": oid(user_id)}, {"$set": update})
    user = await db.users.find_one({"_id": oid(user_id)})
    return clean_user(user)


@api.delete("/users/{user_id}")
async def delete_user(user_id: str, current: dict = Depends(require_role("admin"))):
    if user_id == str(current["_id"]):
        raise HTTPException(400, "Cannot delete yourself")
    await db.users.delete_one({"_id": oid(user_id)})
    return {"ok": True}


@api.get("/users/team")
async def team(user: dict = Depends(get_current_user)):
    rows = await db.users.find({"manager_id": str(user["_id"])}, {"password_hash": 0}).to_list(1000)
    return [clean_user(row) for row in rows]


@api.get("/org-chart")
async def org_chart(_: dict = Depends(get_current_user)):
    users = await db.users.find({}, {"password_hash": 0}).to_list(1000)
    nodes = {str(u["_id"]): {**clean_user(u), "children": []} for u in users}
    roots = []
    for user in users:
        node = nodes[str(user["_id"])]
        manager_id = user.get("manager_id")
        if manager_id and manager_id in nodes:
            nodes[manager_id]["children"].append(node)
        else:
            roots.append(node)
    return roots


@api.post("/upload/receipt")
async def upload_receipt(file: UploadFile = File(...), user: dict = Depends(get_current_user)):
    ext = Path(file.filename).suffix.lower()
    if ext not in [".jpg", ".jpeg", ".png", ".pdf", ".webp", ".gif"]:
        raise HTTPException(400, "Unsupported file type")
    data = await file.read()
    if len(data) > 10 * 1024 * 1024:
        raise HTTPException(400, "File too large")
    rel_path = f"{str(user['_id'])}_{uuid.uuid4().hex}{ext}"
    dest = UPLOAD_DIR / rel_path
    dest.write_bytes(data)
    await db.files.insert_one(
        {
            "storage_path": rel_path,
            "original_filename": file.filename,
            "content_type": file.content_type or "application/octet-stream",
            "owner_id": str(user["_id"]),
            "created_at": datetime.now(timezone.utc).isoformat(),
        }
    )
    return {"path": rel_path, "filename": file.filename}


@api.get("/files/{path:path}")
async def get_file(path: str, _: dict = Depends(get_current_user)):
    record = await db.files.find_one({"storage_path": path})
    file_path = UPLOAD_DIR / path
    if not record or not file_path.exists():
        raise HTTPException(404, "File not found")
    return FileResponse(file_path, media_type=record.get("content_type"), filename=record["original_filename"])


@api.post("/claims")
async def create_claim(payload: ClaimCreate, user: dict = Depends(get_current_user)):
    chain = await build_approval_chain(user)
    if not chain:
        raise HTTPException(400, "No approval chain is configured for your account")
    now = datetime.now(timezone.utc).isoformat()
    doc = {
        **payload.model_dump(),
        "amount": float(payload.amount),
        "submitter_id": str(user["_id"]),
        "submitter_name": user["name"],
        "submitter_role": user["role"],
        "submitter_department": user.get("department", ""),
        "approvals": chain,
        "current_step": 0,
        "status": "pending",
        "created_at": now,
        "updated_at": now,
    }
    result = await db.claims.insert_one(doc)
    doc["_id"] = result.inserted_id
    return claim_to_dict(doc)


@api.get("/claims/mine")
async def my_claims(user: dict = Depends(get_current_user)):
    rows = await db.claims.find({"submitter_id": str(user["_id"])}).to_list(1000)
    return [claim_to_dict(row) for row in rows]


@api.get("/claims/pending")
async def pending_claims(user: dict = Depends(get_current_user)):
    rows = await db.claims.find({"status": "pending"}).sort("created_at", -1).to_list(1000)
    out = []
    for row in rows:
        step = row.get("current_step", 0)
        chain = row.get("approvals", [])
        if step < len(chain) and chain[step]["approver_id"] == str(user["_id"]):
            out.append(claim_to_dict(row))
    return out


@api.get("/claims")
async def list_claims(status: Optional[str] = None, user: dict = Depends(get_current_user)):
    query = {}
    if status:
        query["status"] = status
    if user["role"] not in ("admin", "finance", "senior_manager"):
        query["submitter_id"] = str(user["_id"])
    rows = await db.claims.find(query).sort("created_at", -1).to_list(2000)
    return [claim_to_dict(row) for row in rows]


@api.get("/claims/{claim_id}")
async def get_claim(claim_id: str, _: dict = Depends(get_current_user)):
    claim = await db.claims.find_one({"_id": oid(claim_id)})
    if not claim:
        raise HTTPException(404, "Claim not found")
    return claim_to_dict(claim)


async def act_on_claim(claim_id: str, user: dict, decision: str, comment: str):
    claim = await db.claims.find_one({"_id": oid(claim_id)})
    if not claim:
        raise HTTPException(404, "Claim not found")
    if claim["status"] != "pending":
        raise HTTPException(400, f"Claim is already {claim['status']}")
    step = claim.get("current_step", 0)
    chain = claim.get("approvals", [])
    if step >= len(chain):
        raise HTTPException(400, "No pending approval step")
    current = chain[step]
    if current["approver_id"] != str(user["_id"]):
        raise HTTPException(403, "You are not the current approver")
    now = datetime.now(timezone.utc).isoformat()
    current["status"] = decision
    current["comment"] = comment
    current["action_at"] = now
    new_step = step
    new_status = "pending"
    if decision == "rejected":
        new_status = "rejected"
    elif step + 1 >= len(chain):
        new_status = "reimbursed" if current.get("is_reimbursement") else "approved"
    else:
        new_step = step + 1
    await db.claims.update_one(
        {"_id": oid(claim_id)},
        {"$set": {"approvals": chain, "current_step": new_step, "status": new_status, "updated_at": now}},
    )
    updated = await db.claims.find_one({"_id": oid(claim_id)})
    return claim_to_dict(updated)


@api.post("/claims/{claim_id}/approve")
async def approve_claim(claim_id: str, payload: ActionIn, user: dict = Depends(get_current_user)):
    return await act_on_claim(claim_id, user, "approved", payload.comment)


@api.post("/claims/{claim_id}/reject")
async def reject_claim(claim_id: str, payload: ActionIn, user: dict = Depends(get_current_user)):
    return await act_on_claim(claim_id, user, "rejected", payload.comment)


@api.post("/claims/{claim_id}/reimburse")
async def reimburse_claim(claim_id: str, payload: ActionIn, user: dict = Depends(require_role("finance", "admin"))):
    claim = await db.claims.find_one({"_id": oid(claim_id)})
    if not claim:
        raise HTTPException(404, "Claim not found")
    if claim["status"] == "pending":
        return await act_on_claim(claim_id, user, "approved", payload.comment or "Reimbursed")
    if claim["status"] != "approved":
        raise HTTPException(400, f"Cannot reimburse a {claim['status']} claim")
    now = datetime.now(timezone.utc).isoformat()
    await db.claims.update_one(
        {"_id": oid(claim_id)},
        {"$set": {"status": "reimbursed", "reimbursed_at": now, "reimbursed_by": str(user["_id"]), "updated_at": now}},
    )
    updated = await db.claims.find_one({"_id": oid(claim_id)})
    return claim_to_dict(updated)


@api.get("/reports/summary")
async def report_summary(user: dict = Depends(get_current_user)):
    query = {}
    if user["role"] not in ("admin", "finance", "senior_manager"):
        query["submitter_id"] = str(user["_id"])
    rows = await db.claims.find(query).to_list(5000)
    summary = {"total_claims": len(rows), "total_amount": 0, "reimbursed_amount": 0, "pending_amount": 0}
    buckets = {"by_status": {}, "by_category": {}, "by_department": {}, "by_month": {}}
    for row in rows:
        amount = float(row.get("amount", 0))
        summary["total_amount"] += amount
        if row["status"] == "reimbursed":
            summary["reimbursed_amount"] += amount
        if row["status"] in ("pending", "approved"):
            summary["pending_amount"] += amount
        buckets["by_status"][row["status"]] = buckets["by_status"].get(row["status"], 0) + 1
        buckets["by_category"][row["category"]] = buckets["by_category"].get(row["category"], 0) + amount
        dept = row.get("submitter_department") or "Unassigned"
        buckets["by_department"][dept] = buckets["by_department"].get(dept, 0) + amount
        month = row.get("expense_date", row["created_at"])[:7]
        buckets["by_month"][month] = buckets["by_month"].get(month, 0) + amount
    return {
        **{k: round(v, 2) for k, v in summary.items()},
        "by_status": [{"status": k, "count": v} for k, v in buckets["by_status"].items()],
        "by_category": [{"category": k, "amount": round(v, 2)} for k, v in buckets["by_category"].items()],
        "by_department": [{"department": k, "amount": round(v, 2)} for k, v in buckets["by_department"].items()],
        "by_month": [{"month": k, "amount": round(v, 2)} for k, v in sorted(buckets["by_month"].items())],
    }


@api.get("/reports/export")
async def export_report(_: dict = Depends(get_current_user)):
    rows = await db.claims.find({}).sort("created_at", -1).to_list(5000)
    stream = io.StringIO()
    writer = csv.writer(stream)
    writer.writerow(["Claim ID", "Date", "Submitter", "Role", "Department", "Category", "Title", "Amount", "Currency", "Status"])
    for row in rows:
        writer.writerow([
            str(row["_id"]),
            row.get("expense_date", ""),
            row.get("submitter_name", ""),
            row.get("submitter_role", ""),
            row.get("submitter_department", ""),
            row.get("category", ""),
            row.get("title", ""),
            row.get("amount", 0),
            row.get("currency", "USD"),
            row.get("status", ""),
        ])
    stream.seek(0)
    return StreamingResponse(
        iter([stream.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=expense_report.csv"},
    )

@app.get("/health")
async def health():
    return {"status": "healthy"}


async def seed_user(email: str, password: str, name: str, role: str, department: str, manager_id: Optional[str] = None):
    existing = await db.users.find_one({"email": email})
    if existing:
        return existing
    doc = {
        "email": email,
        "password_hash": hash_password(password),
        "name": name,
        "role": role,
        "department": department,
        "manager_id": manager_id,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    result = await db.users.insert_one(doc)
    doc["_id"] = result.inserted_id
    return doc


@app.on_event("startup")
async def startup():
    await db.users.create_index("email", unique=True)
    await db.users.create_index("role")
    await db.claims.create_index("submitter_id")
    await db.claims.create_index("status")

    await db.claims.create_index("created_at")
    await db.claims.create_index([("submitter_id", 1), ("created_at", -1)])
    await db.claims.create_index([("status", 1), ("created_at", -1)])

    admin = await seed_user(ADMIN_EMAIL, ADMIN_PASSWORD, "System Admin", "admin", "IT")
    finance = await seed_user("finance@expenseflow.com", "Finance@123", "Felicia Finance", "finance", "Finance")
    senior = await seed_user("senior@expenseflow.com", "Senior@123", "Samuel Senior", "senior_manager", "Engineering")
    manager = await seed_user("manager@expenseflow.com", "Manager@123", "Maya Manager", "manager", "Engineering", str(senior["_id"]))
    await seed_user("employee@expenseflow.com", "Employee@123", "Eric Employee", "employee", "Engineering", str(manager["_id"]))
    await seed_user("employee2@expenseflow.com", "Employee@123", "Elena Engineer", "employee", "Engineering", str(manager["_id"]))
    _ = admin, finance


@app.on_event("shutdown")
async def shutdown():
    client.close()


app.include_router(api)


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://20.204.250.8",
        "http://localhost:5173",
        "http://localhost:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
