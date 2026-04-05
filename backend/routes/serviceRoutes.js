const express = require("express");
const {
  createService,
  getAllServices,
  getMyServices,
  getAllServicesAdmin,  // ✅ add this
  updateService,
  deleteService,
} = require("../controllers/serviceController");

const protect   = require("../middlewares/authMiddleware");
const adminOnly = require("../middlewares/adminMiddleware");

const router = express.Router();

// ⚠️ Fixed paths MUST come before /:id

// ── Public ──
router.get("/",            getAllServices);                        // all active

// ── Fixed paths first (before /:id) ──
router.get("/my",          protect,            getMyServices);    // provider own
router.get("/admin/all",   protect, adminOnly, getAllServicesAdmin); // admin all

// ── POST ──
router.post("/",           protect,            createService);    // provider

// ── Dynamic last ──
router.put("/:id",         protect,            updateService);    // provider
router.delete("/:id",      protect,            deleteService);    // provider/admin

module.exports = router;