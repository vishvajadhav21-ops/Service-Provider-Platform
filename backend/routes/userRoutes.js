const express = require("express");
const {
  getMyProfile,
  updateMyProfile,
  getAllUsers,
  getUserById,
  deleteUser
} = require("../controllers/userController");

const protect = require("../middlewares/authMiddleware");
const adminOnly = require("../middlewares/adminMiddleware");

const router = express.Router();

// Logged-in user
router.get("/me", protect, getMyProfile);
router.put("/me", protect, updateMyProfile);

// Admin
router.get("/", protect, adminOnly, getAllUsers);
router.get("/:id", protect, adminOnly, getUserById);
router.delete("/:id", protect, adminOnly, deleteUser);

module.exports = router;