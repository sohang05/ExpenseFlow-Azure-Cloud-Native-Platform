import React, { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const demos = [
  { label: "ADMIN", email: "admin@expenseflow.com", pass: "Admin@123"},
  { label: "EMPLOYEE", email: "employee@expenseflow.com", pass: "Employee@123" },
  { label: "MANAGER", email: "manager@expenseflow.com", pass: "Manager@123" },
  { label: "SENIOR MANAGER", email: "senior@expenseflow.com", pass: "Senior@123" },
  { label: "FINANCE", email: "finance@expenseflow.com", pass: "Finance@123" },
];

export default function Login() {
  const { user, login, error } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("employee@expenseflow.com");
  const [password, setPassword] = useState("Employee@123");
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/dashboard" replace />;

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      await login(email, password);
      navigate("/dashboard");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="login-page">
      {/* Left Pitch Banner */}
      <section className="login-left">
        <div className="login-logo">
          <div className="brand-square">E</div>
          <span className="brand-title" style={{ color: "white" }}>ExpenseFlow</span>
        </div>
        <div className="login-tag micro">FINANCE OS / ENTERPRISE</div>
        <h1 className="hero-title">
          Reimbursements,<br />
          <span className="hero-highlight">precisely</span><br />
          on time.
        </h1>
        <p className="hero-text">
          A hierarchical approvals platform built for modern MNCs — submit, route, audit, pay. From line manager to finance, every claim follows the rules.
        </p>
      </section>

      {/* Right Interaction Side */}
      <section className="login-right">
        <div className="login-right-content">
          <div className="micro" style={{ marginBottom: "6px" }}>SIGN IN</div>
          <h2 className="welcome-title">Welcome back.</h2>
          <p className="welcome-subtitle">Sign in with your corporate credentials.</p>

          <form className="corporate-form" onSubmit={submit}>
            <label>
              EMAIL
              <input 
                type="email" 
                placeholder="you@company.com" 
                value={email} 
                onChange={(e) => setEmail(e.target.value.toLowerCase())} 
                required 
              />
            </label>
            <label>
              PASSWORD
              <input 
                type="password" 
                placeholder="••••••••" 
                value={password} 
                onChange={(e) => setPassword(e.target.value)} 
                required 
              />
            </label>

            {error && <div className="error">{error}</div>}

            <button type="submit" className="button primary full" style={{ height: "48px", letterSpacing: "0.1em" }} disabled={busy}>
              {busy ? "SIGNING IN..." : "SIGN IN"}
            </button>
          </form>

          {/* Interactive Quick-Prefill Grid */}
          <div className="demo-section">
            <div className="micro" style={{ marginBottom: "14px", color: "#777" }}>DEMO ACCOUNTS / CLICK TO PREFILL</div>
            <div className="demo-grid-layout">
              {demos.map((d) => (
                <button
                  type="button"
                  key={d.email}
                  className={`tabs-btn ${email === d.email ? "active" : ""}`}
                  onClick={() => { setEmail(d.email.toLowerCase()); setPassword(d.pass); }}
                >
                  <span className="demo-btn-label">{d.label}</span>
                  <span className="demo-btn-email">{d.email.toLowerCase()}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}