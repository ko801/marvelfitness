
const express = require("express");
const router = express.Router();

const {
    createPayment,
    getAllPayments
} = require("../controllers/paymentController");

const { protect } = require("../middleware/authMiddleware");

// Create payment (protected)
router.post("/", protect, createPayment);

// Get all payments (protected)
router.get("/", protect, getAllPayments);

module.exports = router;
