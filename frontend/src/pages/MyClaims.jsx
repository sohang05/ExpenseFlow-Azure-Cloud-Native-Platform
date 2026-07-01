import React, { useEffect, useState } from "react";
import api, { formatMoney } from "../lib/api.js";
import ClaimDetailModal from "../components/ClaimDetailModal.jsx";
import StatusBadge from "../components/StatusBadge.jsx";

export default function MyClaims() {
  const [claims, setClaims] = useState([]);
  const [selected, setSelected] = useState(null);
  const [filter, setFilter] = useState("all");
  const load = () => api.get("/claims/mine").then((r) => setClaims(r.data));
  useEffect(() => {
    load().catch((error) => {
      console.error("Failed to load claims", error);
      setClaims([]);
    });
  }, []);
  const rows = filter === "all" ? claims : claims.filter((c) => c.status === filter);

  return (
    <div>
      <header className="page-head"><div><div className="micro">CLAIMS</div><h1>My Claims</h1></div></header>
      <Filter value={filter} setValue={setFilter} />
      <ClaimTable rows={rows} onSelect={setSelected} />
      <ClaimDetailModal claim={selected} onClose={() => setSelected(null)} onChanged={load} />
    </div>
  );
}

export function Filter({ value, setValue }) {
  return <div className="tabs">{["all", "pending", "approved", "reimbursed", "rejected"].map((s) => <button className={value === s ? "active" : ""} onClick={() => setValue(s)} key={s}>{s}</button>)}</div>;
}

export function ClaimTable({ rows, onSelect }) {
  const safeRows = Array.isArray(rows) ? rows : [];
  if (!safeRows.length) return <div className="panel empty">No claims found.</div>;
  return (
    <div className="table panel">
      <div className="table-head"><span>Claim</span><span>Category</span><span>Amount</span><span>Status</span></div>
      {safeRows.map((c) => (
        <button className="table-row" key={c.id} onClick={() => onSelect(c)}>
          <span><strong>{c.title}</strong><small>{c.expense_date}</small></span>
          <span>{c.category}</span>
          <span className="mono">{formatMoney(c.amount, c.currency)}</span>
          <span><StatusBadge status={c.status} /></span>
        </button>
      ))}
    </div>
  );
}
