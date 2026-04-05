import axios from "axios";

// ─────────────────────────────────────────────
// Base URL — change this to your backend URL
// ─────────────────────────────────────────────
const BASE_URL = "http://localhost:4000/api";

const axiosInstance = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// ─────────────────────────────────────────────
// REQUEST INTERCEPTOR
// Automatically attaches JWT token to every request
// ─────────────────────────────────────────────
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ─────────────────────────────────────────────
// RESPONSE INTERCEPTOR
// Handles token expiry globally — auto logout on 401
// ─────────────────────────────────────────────
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;

    // Token expired or invalid — clear storage and redirect to login
    if (status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }

    // 403 — Not authorized (wrong role)
    if (status === 403) {
      console.warn("Access denied: insufficient permissions.");
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;