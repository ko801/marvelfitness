const express = require("express");
const router = express.Router();

const {
    createPlan,
    getAllPlans,
    updatePlan,
    deletePlan
} = require("../controllers/planController");

const { protect } = require("../middleware/authMiddleware");

// Create a membership plan
router.post("/", protect, createPlan);

// Get all membership plans
router.get("/", protect, getAllPlans);

// Update membership plan
router.put("/:id", protect, updatePlan);

// Delete membership plan
router.delete("/:id", protect, deletePlan);

module.exports = router;