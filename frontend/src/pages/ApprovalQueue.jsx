import React, { useEffect, useState } from "react";
import api from "../lib/api.js";
import ClaimDetailModal from "../components/ClaimDetailModal.jsx";
import { ClaimTable } from "./MyClaims.jsx";

export default function ApprovalQueue() {
  const [claims, setClaims] = useState([]);
  const [selected, setSelected] = useState(null);
  const load = () => api.get("/claims/pending").then((r) => setClaims(r.data));
  useEffect(() => {
    load().catch((error) => {
      console.error("Failed to load approval queue", error);
      setClaims([]);
    });
  }, []);
  return (
    <div>
      <header className="page-head"><div><div className="micro">APPROVALS</div><h1>Approval Queue <span className="muted mono">({claims.length})</span></h1></div></header>
      <ClaimTable rows={claims} onSelect={setSelected} />
      <ClaimDetailModal claim={selected} onClose={() => setSelected(null)} onChanged={load} />
    </div>
  );
}
