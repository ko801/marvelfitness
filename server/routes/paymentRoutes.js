
const express = require("express");
const router = express.Router();

const {
    createPayment,
    updatePayment,
    getAllPayments
} = require("../controllers/paymentController");

const { protect } = require("../middleware/authMiddleware");

// Create payment
router.post("/", protect, createPayment);

// Get all payments
router.get("/", protect, getAllPayments);

// Update payment
router.put("/:id", protect, updatePayment);

module.exports = router;
