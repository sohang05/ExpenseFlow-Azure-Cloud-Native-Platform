import React, { useEffect, useState } from "react";
import api from "../lib/api.js";

export default function MyTeam() {
  const [team, setTeam] = useState([]);
  useEffect(() => { api.get("/users/team").then((r) => setTeam(r.data)); }, []);
  return (
    <div>
      <header className="page-head"><div><div className="micro">TEAM</div><h1>My Team</h1></div></header>
      <section className="panel">
        {team.length === 0 ? <div className="empty">No direct reports.</div> : team.map((u) => <div className="claim-row" key={u.id}><div><strong>{u.name}</strong><span>{u.email}</span></div><span className="status">{u.role}</span></div>)}
      </section>
    </div>
  );
}
