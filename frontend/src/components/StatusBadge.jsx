import React from "react";

export default function StatusBadge({ status }) {
  const label = String(status || "pending").replace("_", " ").toUpperCase();
  return <span className={`status status-${status}`}>{label}</span>;
}
