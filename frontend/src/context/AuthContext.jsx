import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import api, { apiError, setAuthToken } from "../lib/api.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function refresh() {
    try {
      const { data } = await api.get("/auth/me");
      setUser(data);
    } catch {
      setUser(null);
      setAuthToken(null);
      localStorage.removeItem("expenseflow_token");
    } finally {
      setLoading(false);
    }
  }

  async function login(email, password) {
    setError("");
    try {
      const { data } = await api.post("/auth/login", { email, password });
      localStorage.setItem("expenseflow_token", data.access_token);
      setAuthToken(data.access_token);
      setUser(data.user);
      return data.user;
    } catch (e) {
      setError(apiError(e));
      throw e;
    }
  }

  async function logout() {
    await api.post("/auth/logout").catch(() => {});
    localStorage.removeItem("expenseflow_token");
    setAuthToken(null);
    setUser(null);
  }

  useEffect(() => {
    refresh();
  }, []);

  const value = useMemo(() => ({ user, loading, error, login, logout, refresh }), [user, loading, error]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
