const express = require("express");
const router  = express.Router();

const {
  getServices,
  adoptService,
  getServiceById,
} = require("../controllers/servicesController");

const { protect } = require("../middleware/authMiddleware");

// ── All routes are protected ──
router.get("/",           protect, getServices);
router.post("/adopt",     protect, adoptService);
router.get("/:id",        protect, getServiceById);

module.exports = router;