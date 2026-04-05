import axiosInstance from "./axiosInstance";

// ─────────────────────────────────────────────
// Maps to:  GET /api/services
// Access:   Public
// Returns:  All active services with provider info
// ─────────────────────────────────────────────
export const getAllServicesApi = () => {
  return axiosInstance.get("/services");
};

// ─────────────────────────────────────────────
// Maps to:  GET /api/services/my
// Access:   Private (Provider only)
// Returns:  Services created by logged-in provider
// ─────────────────────────────────────────────
export const getMyServicesApi = () => {
  return axiosInstance.get("/services/my");
};

// ─────────────────────────────────────────────
// Maps to:  GET /api/services/admin/all
// Access:   Private (Admin only)
// Returns:  All services including inactive ones
// ─────────────────────────────────────────────
export const getAllServicesAdminApi = () => {
  return axiosInstance.get("/services/admin/all");
};

// ─────────────────────────────────────────────
// Maps to:  POST /api/services
// Access:   Private (Provider only)
// Body:     { title, category, description, pricePerHour }
// ─────────────────────────────────────────────
export const createServiceApi = (serviceData) => {
  return axiosInstance.post("/services", serviceData);
};

// ─────────────────────────────────────────────
// Maps to:  PUT /api/services/:id
// Access:   Private (Provider — must own the service)
// Body:     { title, category, description, pricePerHour }
// ─────────────────────────────────────────────
export const updateServiceApi = (serviceId, serviceData) => {
  return axiosInstance.put(`/services/${serviceId}`, serviceData);
};

// ─────────────────────────────────────────────
// Maps to:  DELETE /api/services/:id
// Access:   Private (Provider or Admin)
// Action:   Soft delete — sets isActive: false
// ─────────────────────────────────────────────
export const deleteServiceApi = (serviceId) => {
  return axiosInstance.delete(`/services/${serviceId}`);
};