
const Plan = require("../models/Plan");

// Create a membership plan
const createPlan = async (req, res) => {
    try {
        const {
            name,
            duration,
            price,
            description,
            features
        } = req.body;

        if (!name || !duration || price === undefined) {
            return res.status(400).json({
                success: false,
                message: "Name, duration and price are required"
            });
        }

        const plan = await Plan.create({
            name,
            duration,
            price,
            description,
            features
        });

        res.status(201).json({
            success: true,
            message: "Membership plan created successfully",
            plan
        });

    } catch (error) {
        console.error("Create plan error:", error.message);

        res.status(500).json({
            success: false,
            message: "Server error while creating plan"
        });
    }
};


// Get all membership plans
const getAllPlans = async (req, res) => {
    try {
        const plans = await Plan.find().sort({
            createdAt: -1
        });

        res.status(200).json({
            success: true,
            count: plans.length,
            plans
        });

    } catch (error) {
        console.error("Get plans error:", error.message);

        res.status(500).json({
            success: false,
            message: "Server error while fetching plans"
        });
    }
};

// Update an existing membership plan
const updatePlan = async (req, res) => {
    try {
        const { id } = req.params;

        const plan = await Plan.findById(id);

        if (!plan) {
            return res.status(404).json({
                success: false,
                message: "Membership plan not found"
            });
        }

        const updatedPlan = await Plan.findByIdAndUpdate(
            id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        res.status(200).json({
            success: true,
            message: "Membership plan updated successfully",
            plan: updatedPlan
        });

    } catch (error) {
        console.error("Update plan error:", error.message);

        res.status(500).json({
            success: false,
            message: "Server error while updating plan"
        });
    }
};

// Delete a membership plan
const deletePlan = async (req, res) => {
    try {
        const { id } = req.params;

        const plan = await Plan.findByIdAndDelete(id);

        if (!plan) {
            return res.status(404).json({
                success: false,
                message: "Membership plan not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Membership plan deleted successfully"
        });

    } catch (error) {
        console.error("Delete plan error:", error.message);

        res.status(500).json({
            success: false,
            message: "Server error while deleting plan"
        });
    }
};

module.exports = {
    createPlan,
    getAllPlans,
    updatePlan,
    deletePlan
};