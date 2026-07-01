import React, { useEffect, useState } from "react";
import api, { formatMoney } from "../lib/api.js";
import ClaimDetailModal from "../components/ClaimDetailModal.jsx";
import { ClaimTable } from "./MyClaims.jsx";

export default function FinanceQueue() {
  const [tab, setTab] = useState("approved");
  const [claims, setClaims] = useState([]);
  const [selected, setSelected] = useState(null);
  const load = () => api.get("/claims", { params: { status: tab } }).then((r) => setClaims(r.data));
  useEffect(() => { load(); }, [tab]);
  const total = claims.reduce((sum, c) => sum + Number(c.amount || 0), 0);
  return (
    <div>
      <header className="page-head"><div><div className="micro">FINANCE</div><h1>Reimbursement Ledger</h1></div><div className="mono">{formatMoney(total)}</div></header>
      <div className="tabs">{["approved", "reimbursed", "rejected"].map((s) => <button className={tab === s ? "active" : ""} onClick={() => setTab(s)} key={s}>{s === "approved" ? "ready to pay" : s}</button>)}</div>
      <ClaimTable rows={claims} onSelect={setSelected} />
      <ClaimDetailModal claim={selected} onClose={() => setSelected(null)} onChanged={load} />
    </div>
  );
}
