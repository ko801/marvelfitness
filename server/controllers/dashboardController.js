
const Member = require("../models/Member");
const Plan = require("../models/Plan");
const Payment = require("../models/payment");

const {
    calculateMemberDues,
    roundMoney
} = require("../utils/billingUtils");

const getDashboardStats = async (req, res) => {
    try {
        const today = new Date();

        // Selected month from frontend
        const monthParam = req.query.month;
        const monthPattern = /^\d{4}-(0[1-9]|1[0-2])$/;

        let selectedMonth;

        if (monthParam && monthPattern.test(monthParam)) {
            const [year, month] = monthParam.split("-").map(Number);
            selectedMonth = new Date(year, month - 1, 1);
        } else {
            selectedMonth = new Date(
                today.getFullYear(),
                today.getMonth(),
                1
            );
        }

        const monthStart = selectedMonth;

        const nextMonthStart = new Date(
            monthStart.getFullYear(),
            monthStart.getMonth() + 1,
            1
        );

        // Member counts
        const totalMembers = await Member.countDocuments();

        const activeMembers = await Member.countDocuments({
            status: "Active"
        });

        const expiredMembers = await Member.countDocuments({
            status: "Expired"
        });

        const inactiveMembers = await Member.countDocuments({
            status: "Inactive"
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

        // Selected month payments
        const monthlyPayments = await Payment.find({
            paymentDate: {
                $gte: monthStart,
                $lt: nextMonthStart
            }
        });

        const paidPayments = monthlyPayments.filter(
            payment => payment.status === "Paid"
        );

        // Monthly revenue
        const monthlyRevenue = roundMoney(
            paidPayments.reduce(
                (total, payment) => total + Number(payment.amount),
                0
            )
        );

        // Cash collection
        const cashCollection = paidPayments
            .filter(payment => payment.paymentMethod === "Cash")
            .reduce(
                (total, payment) => total + Number(payment.amount),
                0
            );

        // UPI collection
        const upiCollection = paidPayments
            .filter(payment => payment.paymentMethod === "UPI")
            .reduce(
                (total, payment) => total + Number(payment.amount),
                0
            );

        // Revenue overview - last 6 months
        const sixMonthStart = new Date(
            monthStart.getFullYear(),
            monthStart.getMonth() - 5,
            1
        );

        const sixMonthPayments = await Payment.find({
            status: "Paid",
            paymentDate: {
                $gte: sixMonthStart,
                $lt: nextMonthStart
            }
        }).select("amount paymentDate");

        const revenueOverview = [];

        for (let i = 0; i < 6; i++) {
            const currentMonth = new Date(
                sixMonthStart.getFullYear(),
                sixMonthStart.getMonth() + i,
                1
            );

            const year = currentMonth.getFullYear();
            const month = currentMonth.getMonth();

            const revenue = sixMonthPayments
                .filter(payment => {
                    const paymentDate = new Date(payment.paymentDate);

                    return (
                        paymentDate.getFullYear() === year &&
                        paymentDate.getMonth() === month
                    );
                })
                .reduce(
                    (total, payment) => total + Number(payment.amount),
                    0
                );

            revenueOverview.push({
                month: currentMonth.toLocaleString("en-IN", {
                    month: "short",
                    year: "numeric"
                }),
                revenue: roundMoney(revenue)
            });
        }

        // Accurate billing and dues calculation
        const members = await Member.find({
            status: "Active"
        });

        let totalPending = 0;
        let monthlyPending = 0;

        const monthlyPendingMemberIds = new Set();
        const paidMemberIds = new Set();

        for (const member of members) {
            const result = await calculateMemberDues(member, today);

            // All pending billing periods
            totalPending += result.totalPending;

            // Check each billing period for selected month
            result.billingPeriods.forEach(period => {
                const periodStart = new Date(
                    period.billingPeriodStart
                );

                if (
                    periodStart >= monthStart &&
                    periodStart < nextMonthStart
                ) {
                    if (period.fullyPaid) {
                        paidMemberIds.add(member._id.toString());
                    }

                    if (period.pendingAmount > 0) {
                        monthlyPending += period.pendingAmount;

                        monthlyPendingMemberIds.add(
                            member._id.toString()
                        );
                    }
                }
            });
        }

        const pendingFees = roundMoney(totalPending);

        // Selected month in YYYY-MM format
        const formattedSelectedMonth =
            `${monthStart.getFullYear()}-${String(
                monthStart.getMonth() + 1
            ).padStart(2, "0")}`;

        res.status(200).json({
            success: true,
            dashboard: {
                selectedMonth: formattedSelectedMonth,

                totalMembers,
                activeMembers,
                expiredMembers,
                inactiveMembers,
                totalPlans,

                totalRevenue: roundMoney(
                    totalRevenue[0]?.total || 0
                ),

                monthlyRevenue,

                // Only members whose selected month's fee is fully paid
                paidMembers: paidMemberIds.size,

                pendingMembers: monthlyPendingMemberIds.size,

                cashCollection: roundMoney(cashCollection),
                upiCollection: roundMoney(upiCollection),

                pendingFees,
                monthlyPendingFees: roundMoney(monthlyPending),

                revenueOverview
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
