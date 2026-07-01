import React from "react";
import { NavLink } from "react-router-dom";
import { BarChart3, Building2, ClipboardCheck, FilePlus2, LayoutDashboard, ListChecks, LogOut, Users, WalletCards } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

const allItems = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/submit", label: "Submit", icon: FilePlus2, roles: ["employee", "manager", "senior_manager", "finance"] },
  { to: "/my-claims", label: "My Claims", icon: ListChecks, roles: ["employee", "manager", "senior_manager", "finance"] },
  { to: "/approvals", label: "Approvals", icon: ClipboardCheck, roles: ["manager", "senior_manager", "finance", "admin"] },
  { to: "/finance", label: "Finance", icon: WalletCards, roles: ["finance", "admin"] },
  { to: "/team", label: "My Team", icon: Users, roles: ["manager", "senior_manager", "admin"] },
  { to: "/reports", label: "Reports", icon: BarChart3 },
  { to: "/admin/users", label: "Users", icon: Users, roles: ["admin"] },
  { to: "/admin/org-chart", label: "Org Chart", icon: Building2, roles: ["admin", "senior_manager", "manager"] },
];

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const items = allItems.filter((item) => !item.roles || item.roles.includes(user.role));

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-square">E</div>
          <div>
            <div className="brand-title">Expense<span className="brand-blue">Flow</span>
  </div>

  <div className="micro muted role-label">
    {user.role.replace("_", " ").toUpperCase()}
  </div>
          </div>
        </div>
        <nav className="nav">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink key={item.to} to={item.to} className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
                <Icon size={16} />
                {item.label}
              </NavLink>
            );
          })}
        </nav>
        <div className="sidebar-foot">
          <div className="user-block">
            <strong>{user.name}</strong>
            <span>{user.role.replace("_", " ")}</span>
          </div>
          <button className="icon-button" onClick={logout} title="Log out">
            <LogOut size={16} />
          </button>
        </div>
      </aside>
      <main className="main">{children}</main>
    </div>
  );
}
