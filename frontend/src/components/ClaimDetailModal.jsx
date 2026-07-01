import React, { useState } from "react";
import { CheckCircle2, Download, X, XCircle } from "lucide-react";
import api, { API_BASE, apiError, formatMoney, getAuthToken } from "../lib/api.js";
import { useAuth } from "../context/AuthContext.jsx";
import StatusBadge from "./StatusBadge.jsx";

export default function ClaimDetailModal({ claim, onClose, onChanged }) {
  const { user } = useAuth();
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  if (!claim) return null;

  const current = claim.approvals?.[claim.current_step];
  const isMyTurn = claim.status === "pending" && current?.approver_id === user.id;

  async function act(action) {
    setBusy(true);
    try {
      const { data } = await api.post(`/claims/${claim.id}/${action}`, { comment });
      onChanged?.(data);
      onClose();
    } catch (e) {
      alert(apiError(e));
    } finally {
      setBusy(false);
    }
  }

  const fileUrl = claim.receipt_path ? `${API_BASE}/api/files/${claim.receipt_path}?auth=${getAuthToken()}` : null;

  return (
    <div className="modal-backdrop">
      <div className="modal">
        <button className="icon-button modal-close" onClick={onClose}><X size={18} /></button>
        <div className="micro">CLAIM DETAIL</div>
        <h2>{claim.title}</h2>
        <div className="detail-grid">
          <div><span>Submitter</span><strong>{claim.submitter_name}</strong></div>
          <div><span>Amount</span><strong className="mono">{formatMoney(claim.amount, claim.currency)}</strong></div>
          <div><span>Category</span><strong>{claim.category}</strong></div>
          <div><span>Status</span><StatusBadge status={claim.status} /></div>
        </div>
        <p className="muted">{claim.description || "No description provided."}</p>
        {fileUrl && (
          <a className="button secondary" href={fileUrl} target="_blank" rel="noreferrer">
            <Download size={16} /> Receipt
          </a>
        )}
        <div className="timeline">
          {claim.approvals?.map((item, index) => (
            <div className="timeline-row" key={`${item.approver_id}-${index}`}>
              <div className={`dot ${item.status}`} />
              <div>
                <strong>{item.approver_name}</strong>
                <span>{item.approver_role.replace("_", " ")} {item.is_reimbursement ? "/ reimbursement" : ""}</span>
                {item.comment && <p>{item.comment}</p>}
              </div>
            </div>
          ))}
        </div>
        {isMyTurn && (
          <div className="action-panel">
            <textarea value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Decision comment" />
            <div className="row">
              {current?.is_reimbursement ? (
                <button className="button success" disabled={busy} onClick={() => act("reimburse")}><CheckCircle2 size={16} /> Reimburse</button>
              ) : (
                <button className="button success" disabled={busy} onClick={() => act("approve")}><CheckCircle2 size={16} /> Approve</button>
              )}
              <button className="button danger" disabled={busy} onClick={() => act("reject")}><XCircle size={16} /> Reject</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
