
const Member = require("../models/Member");
const Payment = require("../models/payment");

// Parse date input consistently as UTC
const parseDate = (dateValue) => {
    if (!dateValue) return null;

    const [year, month, day] = String(dateValue).split("-").map(Number);

    if (!year || !month || !day) return null;

    const date = new Date(Date.UTC(year, month - 1, day));

    if (
        date.getUTCFullYear() !== year ||
        date.getUTCMonth() !== month - 1 ||
        date.getUTCDate() !== day
    ) {
        return null;
    }

    return date;
};

// Add months without date overflow
const addMonths = (date, months) => {
    const result = new Date(date);
    const day = result.getUTCDate();

    result.setUTCDate(1);
    result.setUTCMonth(result.getUTCMonth() + months);

    const lastDay = new Date(
        Date.UTC(
            result.getUTCFullYear(),
            result.getUTCMonth() + 1,
            0
        )
    ).getUTCDate();

    result.setUTCDate(Math.min(day, lastDay));

    return result;
};

// Calculate membership end date
const calculateEndDate = (startDate, membershipPlan) => {
    const interval = {
        Monthly: 1,
        Quarterly: 3,
        Yearly: 12
    }[membershipPlan];

    if (!interval) return null;

    return addMonths(startDate, interval);
};

// Add a new gym member
const addMember = async (req, res) => {
    try {
        const {
            name,
            phone,
            gender,
            age,
            membershipPlan,
            startDate,
            amount
        } = req.body;

        if (
            !name ||
            !phone ||
            !gender ||
            !age ||
            !membershipPlan ||
            !startDate ||
            amount === undefined
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required fields"
            });
        }

        const validStartDate = parseDate(startDate);

        if (!validStartDate) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid start date"
            });
        }

        const endDate = calculateEndDate(
            validStartDate,
            membershipPlan
        );

        if (!endDate) {
            return res.status(400).json({
                success: false,
                message: "Invalid membership plan"
            });
        }

        const member = await Member.create({
            name,
            phone,
            gender,
            age: Number(age),
            membershipPlan,
            startDate: validStartDate,
            endDate,
            amount: Number(amount)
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

        const {
            name,
            phone,
            gender,
            age,
            membershipPlan,
            startDate,
            amount
        } = req.body;

        const validStartDate = startDate
            ? parseDate(startDate)
            : member.startDate;

        if (!validStartDate) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid start date"
            });
        }

        const updatedPlan = membershipPlan || member.membershipPlan;

        const endDate = calculateEndDate(
            validStartDate,
            updatedPlan
        );

        if (!endDate) {
            return res.status(400).json({
                success: false,
                message: "Invalid membership plan"
            });
        }

        member.name = name ?? member.name;
        member.phone = phone ?? member.phone;
        member.gender = gender ?? member.gender;
        member.age = age !== undefined ? Number(age) : member.age;
        member.membershipPlan = updatedPlan;
        member.startDate = validStartDate;
        member.endDate = endDate;
        member.amount = amount !== undefined
            ? Number(amount)
            : member.amount;

        await member.save();

        res.status(200).json({
            success: true,
            message: "Member updated successfully",
            member
        });

    } catch (error) {
        console.error("Update member error:", error.message);

        res.status(500).json({
            success: false,
            message: "Server error while updating member"
        });
    }
};

// Delete or deactivate a gym member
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

        const paymentCount = await Payment.countDocuments({
            member: id
        });

        if (paymentCount > 0) {
            member.status = "Inactive";
            await member.save();

            return res.status(200).json({
                success: true,
                message: "Member marked as Inactive because records exist",
                member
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
