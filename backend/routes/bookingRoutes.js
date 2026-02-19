const express = require("express");
const {
  createBooking,
  getMyBookings,
  updateBookingStatus,
  cancelBooking,
  getAllBookings
} = require("../controllers/bookingController");

const protect = require("../middlewares/authMiddleware");
const adminOnly = require("../middlewares/adminMiddleware");

const router = express.Router();

// Customer 
router.post("/", protect, createBooking);
router.get("/my", protect, getMyBookings);
router.put("/:id/cancel", protect, cancelBooking);

// Provider
router.put("/:id/status", protect, updateBookingStatus);

// Admin
router.get("/", protect, adminOnly, getAllBookings);

module.exports = router;