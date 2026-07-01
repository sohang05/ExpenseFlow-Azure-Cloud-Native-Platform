import React, { useEffect, useState } from "react";
import api from "../lib/api";

function OrgNode({ node }) {
  return (
    <div className="org-tree-node">
      <div className="org-card">
        <div className="avatar">
          {node.name
            .split(" ")
            .map((x) => x[0])
            .join("")
            .slice(0, 2)}
        </div>

        <div className="org-info">
          <strong>{node.name}</strong>
          <span>
            {node.email} · {node.department}
          </span>
        </div>

        <div className={`org-role ${node.role}`}>
          {node.role.replace("_", " ").toUpperCase()}
        </div>
      </div>

      {node.children?.length > 0 && (
        <div className="org-children">
          <div className="org-branch-line"></div>
          <div className="org-children-list">
            {node.children.map((child) => (
              <OrgNode key={child.id} node={child} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function OrgChart() {
  const [roots, setRoots] = useState([]);

  useEffect(() => {
    api.get("/org-chart").then((res) => setRoots(res.data)).catch(console.error);
  }, []);

  return (
    <div>
      <header className="page-head">
        <div>
          <div className="micro">ORG CHART</div>
          <h1>Reporting Hierarchy</h1>
          <p className="org-subtitle">
            Approval chains follow this hierarchy.
            Reassign managers from the Users page.
          </p>
        </div>
      </header>

      <section className="panel org-panel">
        {roots.map((root) => (
          <OrgNode key={root.id} node={root} />
        ))}
      </section>
    </div>
  );
}