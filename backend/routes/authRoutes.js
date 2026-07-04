const express = require("express");
const router  = express.Router();

const {
  register,
  login,
  getProfile,
  updateScore,
} = require("../controllers/authController");

const { protect } = require("../middleware/authMiddleware");

// ── Public routes ──
router.post("/register", register);
router.post("/login",    login);

// ── Protected routes ──
router.get("/profile",    protect, getProfile);
router.put("/score",      protect, updateScore);

module.exports = router;