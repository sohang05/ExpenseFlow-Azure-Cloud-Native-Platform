import React, { useEffect, useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import api, { formatMoney } from "../lib/api.js";

export default function Reports() {
  const [summary, setSummary] = useState(null);
  useEffect(() => { api.get("/reports/summary").then((r) => setSummary(r.data)); }, []);
  async function exportCsv() {
    const { data } = await api.get("/reports/export", { responseType: "blob" });
    const url = URL.createObjectURL(data);
    const a = document.createElement("a");
    a.href = url;
    a.download = "expense_report.csv";
    a.click();
    URL.revokeObjectURL(url);
  }
  return (
    <div>
      <header className="page-head">
        <div><div className="micro">REPORTS</div><h1>Expense Analytics</h1></div>
        <button className="button primary" onClick={exportCsv}>Export CSV</button>
      </header>
      <div className="kpi-grid">
        <div className="kpi"><span>Total Claims</span><strong>{summary?.total_claims ?? 0}</strong></div>
        <div className="kpi"><span>Total Amount</span><strong>{formatMoney(summary?.total_amount ?? 0)}</strong></div>
        <div className="kpi"><span>Pending</span><strong>{formatMoney(summary?.pending_amount ?? 0)}</strong></div>
        <div className="kpi"><span>Reimbursed</span><strong>{formatMoney(summary?.reimbursed_amount ?? 0)}</strong></div>
      </div>
      <section className="panel chart">
        <h2>By Category</h2>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={summary?.by_category || []}><CartesianGrid stroke="#e5e5e5" /><XAxis dataKey="category" /><YAxis /><Tooltip /><Bar dataKey="amount" fill="#111" /></BarChart>
        </ResponsiveContainer>
      </section>
    </div>
  );
}
