const express = require("express");
const router  = express.Router();

const {
  getDashboard,
  addBalance,
  adoptService,
  completeLesson,
  getTransactions,
} = require("../controllers/dashboardController");

const { protect } = require("../middleware/authMiddleware");

// ── All routes are protected ──
router.get("/",             protect, getDashboard);
router.put("/balance",      protect, addBalance);
router.put("/adopt",        protect, adoptService);
router.put("/lesson",       protect, completeLesson);
router.get("/transactions", protect, getTransactions);

module.exports = router;