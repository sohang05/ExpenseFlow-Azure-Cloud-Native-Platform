import React, { useEffect, useState } from "react";
import api, { apiError } from "../lib/api.js";

const roles = ["employee", "manager", "senior_manager", "finance", "admin"];


export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [error, setError] = useState("");
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [form, setForm] = useState({ email: "", password: "Password@123", name: "", role: "employee", department: "", manager_id: "" });
  const load = async () => {
    setError("");
    const { data } = await api.get("/users");
    setUsers(Array.isArray(data) ? data : []);
  };
  useEffect(() => {
    load().catch((error) => {
      console.error("Failed to load users", error);
      setError(apiError(error));
      setUsers([]);
    });
  }, []);

  async function create(e) {
    e.preventDefault();
    try {
      await api.post("/users", { ...form, manager_id: form.manager_id || null });
      setForm({ email: "", password: "Password@123", name: "", role: "employee", department: "", manager_id: "" });
      await load();
    } catch (e) {
      alert(apiError(e));
    }
  }

  async function patch(id, update) {
    try {
      await api.patch(`/users/${id}`, update);
      await load();
    } catch (e) {
      alert(apiError(e));
    }
  }

  async function removeUser(id) {
  try {
    await api.delete(`/users/${id}`);
    await load();
  } catch (e) {
    alert(apiError(e));
  }
}

  const safeUsers = Array.isArray(users) ? users : [];

  return (
    <div>
      <header className="page-head"><div><div className="micro">ADMIN</div><h1>User Directory</h1></div></header>
     <div className="users-toolbar">
  <button
    className="button primary"
    onClick={() => setShowCreateForm(!showCreateForm)}
  >
    {showCreateForm ? "Close" : "Add User"}
  </button>
</div>

{showCreateForm && (
  <form className="panel form compact create-user-form" onSubmit={create}>
    <div className="form-grid users-form-grid">

      <input
        placeholder="Name"
        value={form.name}
        onChange={(e) => setForm({ ...form, name: e.target.value })}
        required
      />

      <input
        placeholder="Email"
        value={form.email}
        onChange={(e) => setForm({ ...form, email: e.target.value })}
        required
      />

      <select
        value={form.role}
        onChange={(e) => setForm({ ...form, role: e.target.value })}
      >
        {roles.map((r) => (
          <option key={r} value={r}>
            {r.replace("_", " ").toUpperCase()}
          </option>
        ))}
      </select>

      <input
        placeholder="Department"
        value={form.department}
        onChange={(e) =>
          setForm({ ...form, department: e.target.value })
        }
      />
    </div>

    <button className="button primary">
      Create User
    </button>
  </form>
)}
      <div className="table panel">
        <div className="table-head users"><span>Name</span><span>Role</span><span>Department</span><span>Reports To</span><span></span></div>
        {error && <div className="empty">Could not load users: {error}</div>}
        {!error && safeUsers.length === 0 && <div className="empty">No users found.</div>}
        {safeUsers.map((u) => (
          <div className="table-row users" key={u.id}>
  <div className="user-cell">
    <strong>{u.name || "Unnamed"}</strong>
    <small>{u.email || "No email"}</small>
  </div>

  <select
    value={u.role || "employee"}
    onChange={(e) => patch(u.id, { role: e.target.value })}
  >
    {roles.map((r) => (
      <option key={r} value={r}>
        {r.replace("_", " ").toUpperCase()}
      </option>
    ))}
  </select>

  <input
    value={u.department || ""}
    onChange={(e) => patch(u.id, { department: e.target.value })}
  />

  <select
    value={u.manager_id || ""}
    onChange={(e) =>
      patch(u.id, { manager_id: e.target.value || null })
    }
  >
    <option value="">— None —</option>

    {safeUsers
      .filter((m) => m.id !== u.id)
      .map((m) => (
        <option key={m.id} value={m.id}>
          {m.name} ({m.role})
        </option>
      ))}
  </select>

  <button
    className="icon-button danger"
    onClick={() => removeUser(u.id)}
  >
    🗑
  </button>
</div>
        ))}
      </div>
    </div>
  );
}