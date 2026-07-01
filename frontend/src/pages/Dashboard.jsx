import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Clock, Receipt, Wallet } from "lucide-react";
import api, { formatMoney } from "../lib/api.js";
import StatusBadge from "../components/StatusBadge.jsx";
import { useAuth } from "../context/AuthContext.jsx";

function Kpi({ label, value }) {
  return <div className="kpi"><span>{label}</span><strong>{value}</strong></div>;
}

export default function Dashboard() {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [mine, setMine] = useState([]);
  const [pending, setPending] = useState([]);

  useEffect(() => {
    Promise.all([
      api.get("/reports/summary"),
      api.get("/claims/mine"),
      ["manager", "senior_manager", "finance", "admin"].includes(user.role) ? api.get("/claims/pending") : Promise.resolve({ data: [] }),
    ]).then(([s, m, p]) => {
      setSummary(s.data);
      setMine(m.data);
      setPending(p.data);
    });
  }, [user.role]);

  return (
    <div>
      <header className="page-head">
        <div>

<div className="micro">
    {user.role.replace("_"," ").toUpperCase()} OVERVIEW
</div>

<h1>
    Hello, {user.name.split(" ")[0]}.
</h1>

</div>
        <Link className="button primary" to="/submit"><Receipt size={16} /> New Claim</Link>
      </header>
      <div className="kpi-grid">
        <Kpi label="Total Claims" value={summary?.total_claims ?? 0} />
        <Kpi label="Total Amount" value={formatMoney(summary?.total_amount ?? 0)} />
        <Kpi label="Pending Liability" value={formatMoney(summary?.pending_amount ?? 0)} />
        <Kpi label="Reimbursed" value={formatMoney(summary?.reimbursed_amount ?? 0)} />
      </div>
      <div className="two-col">
        <section className="panel">
          <div className="panel-head"><h2>My Recent Claims</h2><Link to="/my-claims">View all <ArrowUpRight size={14} /></Link></div>
          <ClaimList rows={mine.slice(0, 5)} empty="No claims yet." />
        </section>
        <section className="panel">
          <div className="panel-head"><h2>Awaiting My Action</h2><span className="mono">{pending.length}</span></div>
          {pending.length ? <ClaimList rows={pending.slice(0, 5)} /> : <div className="empty"><Clock size={18} /> Nothing awaiting your action.</div>}
        </section>
      </div>
    </div>
  );
}

function ClaimList({ rows, empty }) {
  if (!rows?.length) return <div className="empty">{empty}</div>;
  return rows.map((c) => (
    <div className="claim-row" key={c.id}>
      <div><strong>{c.title}</strong><span>{c.category} / {c.expense_date}</span></div>
      <div className="right"><strong className="mono">{formatMoney(c.amount, c.currency)}</strong><StatusBadge status={c.status} /></div>
    </div>
  ));
}
