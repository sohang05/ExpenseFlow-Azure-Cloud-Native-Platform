# ExpenseFlow

ExpenseFlow is a local FastAPI + MongoDB + React expense reimbursement app. It uses the same high-contrast enterprise UI style from the shared text file, but removes transcript logs, exposed secrets, and hosted-only storage.

## Features

- JWT login with seeded demo users
- Employee claim submission
- Manager and senior manager approval chain
- Finance reimbursement queue
- Receipt upload using local backend storage
- Reports dashboard and CSV export
- Admin user management
- Hierarchical org chart

## Demo Credentials

| Role | Email | Password |
| --- | --- | --- |
| Admin | admin@expenseflow.com | Admin@123 |
| Finance | finance@expenseflow.com | Finance@123 |
| Senior Manager | senior@expenseflow.com | Senior@123 |
| Manager | manager@expenseflow.com | Manager@123 |
| Employee | employee@expenseflow.com | Employee@123 |
| Employee 2 | employee2@expenseflow.com | Employee@123 |

## Requirements

- Python 3.10+
- Node.js 18+
- MongoDB running locally

You can run MongoDB with Docker:

```bash
docker run --name expenseflow-mongo -p 27017:27017 -d mongo:7
```

## Backend Setup

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
uvicorn server:app --reload --host 0.0.0.0 --port 8000
```

On macOS/Linux, activate the virtual environment with:

```bash
source .venv/bin/activate
```

## Frontend Setup

Open a second terminal:

```bash
cd frontend
npm install
copy .env.example .env
npm run dev
```

On macOS/Linux, copy env files with:

```bash
cp .env.example .env
```

Then open:

```text
http://localhost:5173
```

## Suggested Test Flow

1. Log in as `employee@expenseflow.com`.
2. Submit a claim.
3. Log in as `manager@expenseflow.com`.
4. Open Approvals and approve the claim.
5. Log in as `senior@expenseflow.com`.
6. Approve the claim.
7. Log in as `finance@expenseflow.com`.
8. Reimburse the claim.
9. Open Reports and export CSV.

## Local Notes

- `backend/uploads` stores uploaded receipts locally.
- The app seeds demo users on backend startup if they do not already exist.
- Do not commit real `.env` files.
- Replace `JWT_SECRET` in `backend/.env` for real usage.
