
const express = require("express");
const router = express.Router();

const { getMonthlyDues } = require("../controllers/duesController");
const { protect } = require("../middleware/authMiddleware");

// Get monthly dues (protected)
router.get("/", protect, getMonthlyDues);

module.exports = router;
