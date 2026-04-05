import { useState, useEffect, useCallback } from "react";
import {
  getMyBookingsApi,
  getAllBookingsApi,
  createBookingApi,
  updateBookingStatusApi,
  cancelBookingApi,
} from "../api/bookingApi";
import { useAuth } from "../hooks/useAuth";

const useBookings = (fetchOnMount = true) => {
  const { isAdmin } = useAuth();

  const [bookings,  setBookings]  = useState([]);
  const [loading,   setLoading]   = useState(false);
  const [error,     setError]     = useState("");
  const [success,   setSuccess]   = useState("");

  // ── Derived filter states ──
  const [filterStatus,   setFilterStatus]   = useState("ALL");
  const [filterCategory, setFilterCategory] = useState("ALL");
  const [searchQuery,    setSearchQuery]     = useState("");

  // ─────────────────────────────────────────────
  // FETCH
  // Admin  → GET /api/bookings       (all bookings)
  // Others → GET /api/bookings/my    (own bookings)
  // ─────────────────────────────────────────────
  const fetchBookings = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = isAdmin
        ? await getAllBookingsApi()
        : await getMyBookingsApi();
      setBookings(data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch bookings.");
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (fetchOnMount) fetchBookings();
  }, [fetchOnMount, fetchBookings]);

  // ─────────────────────────────────────────────
  // CREATE BOOKING
  // POST /api/bookings
  // Body: { serviceId, bookingDate, timeSlot }
  // ─────────────────────────────────────────────
  const createBooking = useCallback(async (bookingData) => {
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      const { data } = await createBookingApi(bookingData);
      setBookings((prev) => [data.booking, ...prev]);
      setSuccess("Booking created successfully!");
      return { success: true, booking: data.booking };
    } catch (err) {
      const message = err.response?.data?.message || "Failed to create booking.";
      setError(message);
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  }, []);

  // ─────────────────────────────────────────────
  // UPDATE STATUS (Provider)
  // PUT /api/bookings/:id/status
  // Body: { status } — CONFIRMED | COMPLETED | CANCELLED
  // ─────────────────────────────────────────────
  const updateBookingStatus = useCallback(async (bookingId, status) => {
    setError("");
    setSuccess("");
    try {
      const { data } = await updateBookingStatusApi(bookingId, status);
      setBookings((prev) =>
        prev.map((b) =>
          b._id === bookingId ? { ...b, status: data.booking.status } : b
        )
      );
      setSuccess(`Booking marked as ${status}.`);
      return { success: true };
    } catch (err) {
      const message = err.response?.data?.message || "Failed to update status.";
      setError(message);
      return { success: false, message };
    }
  }, []);

  // ─────────────────────────────────────────────
  // CANCEL BOOKING (Customer)
  // PUT /api/bookings/:id/cancel
  // ─────────────────────────────────────────────
  const cancelBooking = useCallback(async (bookingId) => {
    setError("");
    setSuccess("");
    try {
      await cancelBookingApi(bookingId);
      setBookings((prev) =>
        prev.map((b) =>
          b._id === bookingId ? { ...b, status: "CANCELLED" } : b
        )
      );
      setSuccess("Booking cancelled successfully.");
      return { success: true };
    } catch (err) {
      const message = err.response?.data?.message || "Failed to cancel booking.";
      setError(message);
      return { success: false, message };
    }
  }, []);

  // ─────────────────────────────────────────────
  // CLEAR MESSAGES
  // ─────────────────────────────────────────────
  const clearMessages = useCallback(() => {
    setError("");
    setSuccess("");
  }, []);

  // ─────────────────────────────────────────────
  // FILTERED BOOKINGS
  // Filter by status + category + search query
  // All done client-side on fetched data
  // ─────────────────────────────────────────────
  const filteredBookings = bookings.filter((b) => {
    const matchStatus = filterStatus === "ALL" || b.status === filterStatus;

    const matchCategory =
      filterCategory === "ALL" ||
      b.service?.category === filterCategory;

    const query = searchQuery.toLowerCase();
    const matchSearch =
      !query ||
      b.service?.title?.toLowerCase().includes(query)    ||
      b.customer?.name?.toLowerCase().includes(query)    ||
      b.provider?.name?.toLowerCase().includes(query)    ||
      b.timeSlot?.toLowerCase().includes(query);

    return matchStatus && matchCategory && matchSearch;
  });

  // ─────────────────────────────────────────────
  // STATS — used in dashboards
  // ─────────────────────────────────────────────
  const stats = {
    total    : bookings.length,
    pending  : bookings.filter((b) => b.status === "PENDING").length,
    confirmed: bookings.filter((b) => b.status === "CONFIRMED").length,
    completed: bookings.filter((b) => b.status === "COMPLETED").length,
    cancelled: bookings.filter((b) => b.status === "CANCELLED").length,
    revenue  : bookings
      .filter((b) => b.status === "COMPLETED")
      .reduce((sum, b) => sum + (b.totalPrice || 0), 0),
  };

  return {
    // Data
    bookings,
    filteredBookings,
    stats,
    // States
    loading,
    error,
    success,
    // Filters
    filterStatus,
    filterCategory,
    searchQuery,
    setFilterStatus,
    setFilterCategory,
    setSearchQuery,
    // Actions
    fetchBookings,
    createBooking,
    updateBookingStatus,
    cancelBooking,
    clearMessages,
  };
};

export default useBookings;