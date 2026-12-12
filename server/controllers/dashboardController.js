
const Member = require("../models/Member");
const Plan = require("../models/Plan");
const Payment = require("../models/payment");
const Attendance = require("../models/attendence");

const getDashboardStats = async (req, res) => {
    try {
        const totalMembers = await Member.countDocuments();

        const activeMembers = await Member.countDocuments({
            status: "Active"
        });

        const expiredMembers = await Member.countDocuments({
            status: "Expired"
        });

        const totalPlans = await Plan.countDocuments();

        // All-time paid revenue
        const totalRevenue = await Payment.aggregate([
            {
                $match: { status: "Paid" }
            },
            {
                $group: {
                    _id: null,
                    total: { $sum: "$amount" }
                }
            }
        ]);

        // Current month date range
        const now = new Date();

        const monthStart = new Date(
            now.getFullYear(),
            now.getMonth(),
            1
        );

        const nextMonthStart = new Date(
            now.getFullYear(),
            now.getMonth() + 1,
            1
        );

        // Current month payments
        const monthlyPayments = await Payment.find({
            paymentDate: {
                $gte: monthStart,
                $lt: nextMonthStart
            }
        });

        const paidPayments = monthlyPayments.filter(
            payment => payment.status === "Paid"
        );

        const pendingPayments = monthlyPayments.filter(
            payment => payment.status === "Pending"
        );

        // Unique members with paid payments
        const paidMemberIds = new Set(
            paidPayments.map(payment => payment.member?.toString())
                .filter(Boolean)
        );

        // Unique members with pending payments
        const pendingMemberIds = new Set(
            pendingPayments.map(payment => payment.member?.toString())
                .filter(Boolean)
        );

        // Cash collection
        const cashCollection = paidPayments
            .filter(payment => payment.paymentMethod === "Cash")
            .reduce((total, payment) => total + payment.amount, 0);

        // UPI collection
        const upiCollection = paidPayments
            .filter(payment => payment.paymentMethod === "UPI")
            .reduce((total, payment) => total + payment.amount, 0);

        // Recorded pending payment amount
        const pendingFees = pendingPayments.reduce(
            (total, payment) => total + payment.amount,
            0
        );

        // Today's attendance
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        const todayAttendance = await Attendance.countDocuments({
            date: {
                $gte: today,
                $lt: tomorrow
            }
        });

        res.status(200).json({
            success: true,
            dashboard: {
                totalMembers,
                activeMembers,
                expiredMembers,
                totalPlans,
                totalRevenue: totalRevenue[0]?.total || 0,
                paidMembers: paidMemberIds.size,
                pendingMembers: pendingMemberIds.size,
                cashCollection,
                upiCollection,
                pendingFees,
                todayAttendance
            }
        });

    } catch (error) {
        console.error("Dashboard error:", error.message);

        res.status(500).json({
            success: false,
            message: "Server error while fetching dashboard stats"
        });
    }
};

module.exports = { getDashboardStats };
