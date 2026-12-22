
const Payment = require("../models/payment");
const Member = require("../models/Member");

// Add months without overflowing dates like January 31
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

const roundMoney = (amount) =>
    Math.round((amount + Number.EPSILON) * 100) / 100;

// Generate billing allocations
const generateBillingAllocations = async (
    member,
    paymentAmount,
    excludePaymentId = null
) => {
    const interval =
        member.membershipPlan === "Monthly" ? 1 :
        member.membershipPlan === "Quarterly" ? 3 :
        member.membershipPlan === "Yearly" ? 12 : 0;

    if (!interval || !member.startDate) {
        throw new Error("Invalid membership plan or joining date");
    }

    const fee = Number(member.amount);

    if (!Number.isFinite(fee) || fee <= 0) {
        throw new Error("Member fee must be greater than zero");
    }

    const query = {
        member: member._id,
        status: "Paid"
    };

    // Ignore the payment currently being edited
    if (excludePaymentId) {
        query._id = { $ne: excludePaymentId };
    }

    const previousPayments = await Payment.find(query);

    let remainingAmount = roundMoney(paymentAmount);
    let periodStart = new Date(member.startDate);
    const allocations = [];

    const paidByPeriod = new Map();

    previousPayments.forEach((payment) => {
        (payment.billingAllocations || []).forEach((allocation) => {
            const key =
                `${new Date(allocation.billingPeriodStart).getTime()}_` +
                `${new Date(allocation.billingPeriodEnd).getTime()}`;

            const previousAmount = paidByPeriod.get(key) || 0;

            paidByPeriod.set(
                key,
                roundMoney(previousAmount + Number(allocation.amount))
            );
        });
    });

    for (let i = 0; remainingAmount > 0 && i < 600; i++) {
        const periodEnd = addMonths(periodStart, interval);

        const key =
            `${periodStart.getTime()}_${periodEnd.getTime()}`;

        const alreadyPaid = paidByPeriod.get(key) || 0;

        const pendingAmount = roundMoney(
            Math.max(0, fee - alreadyPaid)
        );

        if (pendingAmount > 0) {
            const allocatedAmount = roundMoney(
                Math.min(remainingAmount, pendingAmount)
            );

            allocations.push({
                billingPeriodStart: new Date(periodStart),
                billingPeriodEnd: new Date(periodEnd),
                amount: allocatedAmount
            });

            remainingAmount = roundMoney(
                remainingAmount - allocatedAmount
            );
        }

        periodStart = periodEnd;
    }

    if (remainingAmount > 0) {
        throw new Error("Unable to allocate the complete payment");
    }

    return allocations;
};

// Create payment
const createPayment = async (req, res) => {
    try {
        const {
            memberId,
            amount,
            paymentMethod,
            status,
            transactionId,
            description,
            paymentDate
        } = req.body;

        if (!memberId || amount === undefined || !paymentMethod) {
            return res.status(400).json({
                success: false,
                message: "Member ID, amount and payment method are required"
            });
        }

        const paymentAmount = Number(amount);

        if (!Number.isFinite(paymentAmount) || paymentAmount <= 0) {
            return res.status(400).json({
                success: false,
                message: "Amount must be greater than zero"
            });
        }

        const validMethods = ["Cash", "UPI", "Card", "Online"];
        const paymentStatus = status || "Paid";
        const validStatuses = ["Paid", "Pending", "Failed"];

        if (!validMethods.includes(paymentMethod)) {
            return res.status(400).json({
                success: false,
                message: "Invalid payment method"
            });
        }

        if (!validStatuses.includes(paymentStatus)) {
            return res.status(400).json({
                success: false,
                message: "Invalid payment status"
            });
        }

        const member = await Member.findById(memberId);

        if (!member) {
            return res.status(404).json({
                success: false,
                message: "Member not found"
            });
        }

        let billingAllocations = [];

        if (paymentStatus === "Paid") {
            billingAllocations = await generateBillingAllocations(
                member,
                paymentAmount
            );
        }

        const payment = await Payment.create({
            member: memberId,
            amount: paymentAmount,
            paymentMethod,
            status: paymentStatus,
            transactionId,
            description,
            paymentDate: paymentDate || new Date(),
            billingAllocations
        });

        res.status(201).json({
            success: true,
            message: "Payment created successfully",
            payment
        });

    } catch (error) {
        console.error("Create payment error:", error.message);

        res.status(400).json({
            success: false,
            message: error.message || "Unable to create payment"
        });
    }
};

// Update existing payment
const updatePayment = async (req, res) => {
    try {
        const { id } = req.params;

        const {
            memberId,
            amount,
            paymentMethod,
            status,
            transactionId,
            description,
            paymentDate
        } = req.body;

        const payment = await Payment.findById(id);

        if (!payment) {
            return res.status(404).json({
                success: false,
                message: "Payment not found"
            });
        }

        const updatedMemberId = memberId || payment.member.toString();
        const updatedAmount =
            amount === undefined ? Number(payment.amount) : Number(amount);

        const updatedMethod = paymentMethod || payment.paymentMethod;
        const updatedStatus = status || payment.status;

        if (!Number.isFinite(updatedAmount) || updatedAmount <= 0) {
            return res.status(400).json({
                success: false,
                message: "Amount must be greater than zero"
            });
        }

        if (!["Cash", "UPI", "Card", "Online"].includes(updatedMethod)) {
            return res.status(400).json({
                success: false,
                message: "Invalid payment method"
            });
        }

        if (!["Paid", "Pending", "Failed"].includes(updatedStatus)) {
            return res.status(400).json({
                success: false,
                message: "Invalid payment status"
            });
        }

        const member = await Member.findById(updatedMemberId);

        if (!member) {
            return res.status(404).json({
                success: false,
                message: "Member not found"
            });
        }

        let updatedDate = payment.paymentDate;

        if (paymentDate !== undefined) {
            updatedDate = new Date(paymentDate);

            if (Number.isNaN(updatedDate.getTime())) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid payment date"
                });
            }
        }

        let billingAllocations = [];

        if (updatedStatus === "Paid") {
            billingAllocations = await generateBillingAllocations(
                member,
                updatedAmount,
                payment._id
            );
        }

        payment.member = updatedMemberId;
        payment.amount = updatedAmount;
        payment.paymentMethod = updatedMethod;
        payment.status = updatedStatus;
        payment.paymentDate = updatedDate;
        payment.transactionId = transactionId ?? payment.transactionId;
        payment.description = description ?? payment.description;
        payment.billingAllocations = billingAllocations;

        await payment.save();

        res.status(200).json({
            success: true,
            message: "Payment updated successfully",
            payment
        });

    } catch (error) {
        console.error("Update payment error:", error.message);

        res.status(400).json({
            success: false,
            message: error.message || "Unable to update payment"
        });
    }
};

// Get all payments
const getAllPayments = async (req, res) => {
    try {
        const payments = await Payment.find()
            .populate("member", "name phone")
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
    updatePayment,
    getAllPayments
};
