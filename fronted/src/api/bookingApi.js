import axiosInstance from "./axiosInstance";

// ─────────────────────────────────────────────
// Maps to:  POST /api/bookings
// Access:   Private (Customer)
// Body:     { serviceId, bookingDate, timeSlot }
// ─────────────────────────────────────────────
export const createBookingApi = (bookingData) => {
  return axiosInstance.post("/bookings", bookingData);
};

// ─────────────────────────────────────────────
// Maps to:  GET /api/bookings/my
// Access:   Private (Customer + Provider)
// Returns:  All bookings where user is customer OR provider
// ─────────────────────────────────────────────
export const getMyBookingsApi = () => {
  return axiosInstance.get("/bookings/my");
};

// ─────────────────────────────────────────────
// Maps to:  PUT /api/bookings/:id/status
// Access:   Private (Provider only)
// Body:     { status }  — "CONFIRMED" | "COMPLETED" | "CANCELLED"
// ─────────────────────────────────────────────
export const updateBookingStatusApi = (bookingId, status) => {
  return axiosInstance.put(`/bookings/${bookingId}/status`, { status });
};

// ─────────────────────────────────────────────
// Maps to:  PUT /api/bookings/:id/cancel
// Access:   Private (Customer only)
// ─────────────────────────────────────────────
export const cancelBookingApi = (bookingId) => {
  return axiosInstance.put(`/bookings/${bookingId}/cancel`);
};

// ─────────────────────────────────────────────
// Maps to:  GET /api/bookings
// Access:   Private (Admin only)
// Returns:  All bookings in the system
// ─────────────────────────────────────────────
export const getAllBookingsApi = () => {
  return axiosInstance.get("/bookings");
};