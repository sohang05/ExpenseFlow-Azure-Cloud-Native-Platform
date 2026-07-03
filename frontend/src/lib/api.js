import axios from "axios";

<<<<<<< HEAD
export const API_BASE = import.meta.env.VITE_BACKEND_URL || "";
=======
export const API_BASE = window.location.origin;
>>>>>>> f8c6378 (Add Kubernetes configs for backend, frontend, and MongoDB)

const api = axios.create({
  baseURL: `${API_BASE}/api`,
  withCredentials: true,
});

export function setAuthToken(token) {
  if (token) api.defaults.headers.common.Authorization = `Bearer ${token}`;
  else delete api.defaults.headers.common.Authorization;
}

export function getAuthToken() {
  return localStorage.getItem("expenseflow_token");
}

export function formatMoney(value, currency = "USD") {
  return new Intl.NumberFormat(undefined, { style: "currency", currency }).format(Number(value || 0));
}

export function apiError(error) {
  const detail = error?.response?.data?.detail;
  if (Array.isArray(detail)) return detail.map((d) => d.msg).join(", ");
  return detail || error.message || "Something went wrong";
}

setAuthToken(getAuthToken());
export default api;
