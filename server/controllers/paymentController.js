
const Payment = require("../models/payment");
const Member = require("../models/Member");

// Create a new payment
const createPayment = async (req, res) => {
    try {
        const {
            memberId,
            amount,
            paymentMethod,
            status,
            transactionId,
            description
        } = req.body;

        if (!memberId || amount === undefined || !paymentMethod) {
            return res.status(400).json({
                success: false,
                message: "Member ID, amount and payment method are required"
            });
        }

        if (Number(amount) <= 0 || !Number.isFinite(Number(amount))) {
            return res.status(400).json({
                success: false,
                message: "Amount must be greater than zero"
            });
        }

        const member = await Member.findById(memberId);

        if (!member) {
            return res.status(404).json({
                success: false,
                message: "Member not found"
            });
        }

        const payment = await Payment.create({
            member: memberId,
            amount,
            paymentMethod,
            status,
            transactionId,
            description
        });

        res.status(201).json({
            success: true,
            message: "Payment created successfully",
            payment
        });

    } catch (error) {
        console.error("Create payment error:", error.message);

        res.status(500).json({
            success: false,
            message: "Server error while creating payment"
        });
    }
};

// Get all payments
const getAllPayments = async (req, res) => {
    try {
        const payments = await Payment.find()
            .populate("member", "name email phone")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: payments.length,
            payments
        });

    } catch (error) {
        console.error("Get payments error:", error.message);

        res.status(500).json({
            success: false,
            message: "Server error while fetching payments"
        });
    }
};

module.exports = {
    createPayment,
    getAllPayments
};
