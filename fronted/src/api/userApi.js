import axiosInstance from "./axiosInstance";

// ─────────────────────────────────────────────
// Maps to:  GET /api/users/me
// Access:   Private (any logged-in user)
// Returns:  Logged-in user's full profile
// ─────────────────────────────────────────────
export const getMyProfileApi = () => {
  return axiosInstance.get("/users/me");
};

// ─────────────────────────────────────────────
// Maps to:  PUT /api/users/me
// Access:   Private (any logged-in user)
// Body:     { name, phone, place }
// ─────────────────────────────────────────────
export const updateMyProfileApi = (profileData) => {
  return axiosInstance.put("/users/me", profileData);
};

// ─────────────────────────────────────────────
// Maps to:  GET /api/users
// Access:   Private (Admin only)
// Returns:  All users in the system
// ─────────────────────────────────────────────
export const getAllUsersApi = () => {
  return axiosInstance.get("/users");
};

// ─────────────────────────────────────────────
// Maps to:  GET /api/users/:id
// Access:   Private (Admin only)
// Returns:  Single user by ID
// ─────────────────────────────────────────────
export const getUserByIdApi = (userId) => {
  return axiosInstance.get(`/users/${userId}`);
};

// ─────────────────────────────────────────────
// Maps to:  DELETE /api/users/:id
// Access:   Private (Admin only)
// ─────────────────────────────────────────────
export const deleteUserApi = (userId) => {
  return axiosInstance.delete(`/users/${userId}`);
};