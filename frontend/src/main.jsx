import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext.jsx";
import Layout from "./components/Layout.jsx";
import Login from "./pages/Login.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import SubmitClaim from "./pages/SubmitClaim.jsx";
import MyClaims from "./pages/MyClaims.jsx";
import ApprovalQueue from "./pages/ApprovalQueue.jsx";
import FinanceQueue from "./pages/FinanceQueue.jsx";
import Reports from "./pages/Reports.jsx";
import AdminUsers from "./pages/AdminUsers.jsx";
import OrgChart from "./pages/OrgChart.jsx";
import MyTeam from "./pages/MyTeam.jsx";
import "./styles.css";

function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="screen-center mono muted">Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/dashboard" replace />;
  return <Layout>{children}</Layout>;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/submit" element={<ProtectedRoute roles={["employee", "manager", "senior_manager", "finance"]}><SubmitClaim /></ProtectedRoute>} />
      <Route path="/my-claims" element={<ProtectedRoute roles={["employee", "manager", "senior_manager", "finance"]}><MyClaims /></ProtectedRoute>} />
      <Route path="/approvals" element={<ProtectedRoute roles={["manager", "senior_manager", "finance", "admin"]}><ApprovalQueue /></ProtectedRoute>} />
      <Route path="/finance" element={<ProtectedRoute roles={["finance", "admin"]}><FinanceQueue /></ProtectedRoute>} />
      <Route path="/team" element={<ProtectedRoute roles={["manager", "senior_manager", "admin"]}><MyTeam /></ProtectedRoute>} />
      <Route path="/reports" element={<ProtectedRoute><Reports /></ProtectedRoute>} />
      <Route path="/admin/users" element={<ProtectedRoute roles={["admin"]}><AdminUsers /></ProtectedRoute>} />
      <Route path="/admin/org-chart" element={<ProtectedRoute roles={["admin", "senior_manager", "manager"]}><OrgChart /></ProtectedRoute>} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  </React.StrictMode>
);
