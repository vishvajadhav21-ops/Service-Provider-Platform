const express = require("express");
const {
  createService,
  getAllServices,
  getMyServices,
  updateService,
  deleteService
} = require("../controllers/serviceController");

const protect = require("../middlewares/authMiddleware");
const adminOnly = require("../middlewares/adminMiddleware");

const router = express.Router();

// Public
router.get("/", getAllServices);

// Provider
router.post("/", protect, createService);
router.get("/my", protect, getMyServices);
router.put("/:id", protect, updateService);

// Provider or Admin
router.delete("/:id", protect, deleteService);

// Admin example
router.get("/admin/all", protect, adminOnly, getAllServices);

module.exports = router;