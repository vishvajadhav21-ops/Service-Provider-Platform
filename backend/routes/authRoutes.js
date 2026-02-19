const express = require("express");
const { register, login } = require("../controllers/authController");
const protect = require("../middlewares/authMiddleware");

const router = express.Router();

router.post("/register", register);
router.post("/login", login);

// Protected route example
router.get("/profile", protect, (req, res) => {
  res.json(req.user);
});

module.exports = router;