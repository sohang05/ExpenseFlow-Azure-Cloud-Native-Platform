import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Upload } from "lucide-react";
import api, { apiError } from "../lib/api.js";

const categories = ["Travel", "Meals", "Accommodation", "Office Supplies", "Software", "Training", "Client Entertainment", "Other"];

export default function SubmitClaim() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: "", category: "Travel", amount: "", currency: "USD", expense_date: new Date().toISOString().slice(0, 10), description: "" });
  const [receipt, setReceipt] = useState(null);
  const [busy, setBusy] = useState(false);

  async function upload(file) {
    const fd = new FormData();
    fd.append("file", file);
    const { data } = await api.post("/upload/receipt", fd);
    setReceipt(data);
  }

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      await api.post("/claims", { ...form, amount: Number(form.amount), receipt_path: receipt?.path, receipt_filename: receipt?.filename });
      navigate("/my-claims");
    } catch (e) {
      alert(apiError(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <header className="page-head"><div><div className="micro">EXPENSES / NEW</div><h1>Submit an expense claim.</h1></div></header>
      <form className="form panel wide" onSubmit={submit}>
        <label>Claim title<input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Client dinner - Acme Corp" /></label>
        <div className="form-grid">
          <label>Category<select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>{categories.map((c) => <option key={c}>{c}</option>)}</select></label>
          <label>Amount<input required type="number" min="0.01" step="0.01" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} /></label>
          <label>Date<input required type="date" value={form.expense_date} onChange={(e) => setForm({ ...form, expense_date: e.target.value })} /></label>
        </div>
        <label>Description<textarea rows="4" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
        <label className="upload"><Upload size={18} /> {receipt?.filename || "Attach receipt"}<input type="file" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} /></label>
        <div className="row"><button className="button primary" disabled={busy}>Submit Claim</button><button type="button" className="button secondary" onClick={() => navigate(-1)}>Cancel</button></div>
      </form>
    </div>
  );
}
