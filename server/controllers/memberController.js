
const Member = require("../models/Member");
const Payment = require("../models/payment");
const Attendance = require("../models/attendence");

// Add a new gym member
const addMember = async (req, res) => {
    try {
        const {
            name,
            phone,
            gender,
            age,
            membershipPlan,
            endDate,
            amount
        } = req.body;

        // Validate required fields
        if (
            !name ||
            !phone ||
            !gender ||
            !age ||
            !membershipPlan ||
            !endDate ||
            amount === undefined
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required fields"
            });
        }

        const member = await Member.create({
            name,
            phone,
            gender,
            age,
            membershipPlan,
            endDate,
            amount
        });

        res.status(201).json({
            success: true,
            message: "Member added successfully",
            member
        });

    } catch (error) {
        console.error("Add member error:", error.message);

        res.status(500).json({
            success: false,
            message: "Server error while adding member"
        });
    }
};


// Get all gym members
const getAllMembers = async (req, res) => {
    try {
        const members = await Member.find().sort({
            createdAt: -1
        });

        res.status(200).json({
            success: true,
            count: members.length,
            members
        });

    } catch (error) {
        console.error("Get members error:", error.message);

        res.status(500).json({
            success: false,
            message: "Server error while fetching members"
        });
    }
};


// Update an existing gym member
const updateMember = async (req, res) => {
    try {
        const { id } = req.params;

        const member = await Member.findById(id);

        if (!member) {
            return res.status(404).json({
                success: false,
                message: "Member not found"
            });
        }

        const updatedMember = await Member.findByIdAndUpdate(
            id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        res.status(200).json({
            success: true,
            message: "Member updated successfully",
            member: updatedMember
        });

    } catch (error) {
        console.error("Update member error:", error.message);

        res.status(500).json({
            success: false,
            message: "Server error while updating member"
        });
    }
};


// Delete a gym member
const deleteMember = async (req, res) => {
    try {
        const { id } = req.params;

        const member = await Member.findById(id);

        if (!member) {
            return res.status(404).json({
                success: false,
                message: "Member not found"
            });
        }

        const [paymentCount, attendanceCount] = await Promise.all([
            Payment.countDocuments({ member: id }),
            Attendance.countDocuments({ member: id })
        ]);

        if (paymentCount > 0 || attendanceCount > 0) {
            return res.status(400).json({
                success: false,
                message: "Cannot delete member because payment or attendance records exist"
            });
        }

        await Member.findByIdAndDelete(id);

        res.status(200).json({
            success: true,
            message: "Member deleted successfully"
        });

    } catch (error) {
        console.error("Delete member error:", error.message);

        res.status(500).json({
            success: false,
            message: "Server error while deleting member"
        });
    }
};


module.exports = {
    addMember,
    getAllMembers,
    updateMember,
    deleteMember
};
