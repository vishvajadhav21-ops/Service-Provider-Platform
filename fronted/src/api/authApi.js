import axiosInstance from "./axiosInstance";

// ─────────────────────────────────────────────
// Maps to:  POST /api/auth/register
// Access:   Public
// Body:     { name, email, password, phone, place, role }
// ─────────────────────────────────────────────
export const registerApi = (formData) => {
  return axiosInstance.post("/auth/register", formData);
};

// ─────────────────────────────────────────────
// Maps to:  POST /api/auth/login
// Access:   Public
// Body:     { email, password }
// ─────────────────────────────────────────────
export const loginApi = (formData) => {
  return axiosInstance.post("/auth/login", formData);
};

// ─────────────────────────────────────────────
// Maps to:  GET /api/auth/profile
// Access:   Private (any logged-in user)
// ─────────────────────────────────────────────
export const getAuthProfileApi = () => {
  return axiosInstance.get("/auth/profile");
};