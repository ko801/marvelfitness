const Member = require("../models/Member");
const { calculateMemberDues, roundMoney } = require("../utils/billingUtils");

// Get unpaid and partially paid dues for active and expired members.
// Inactive members are intentionally excluded.
const getMonthlyDues = async (req, res) => {
    try {
        const today = new Date();

        const members = await Member.find({
            status: { $in: ["Active", "Expired"] }
        }).sort({ name: 1 });

        const dues = [];

        for (const member of members) {
            const result = await calculateMemberDues(member, today);
            dues.push(...result.dues);
        }

        res.status(200).json({
            success: true,
            count: dues.length,
            totalPending: roundMoney(
                dues.reduce(
                    (total, due) => total + due.pendingAmount,
                    0
                )
            ),
            dues
        });

    } catch (error) {
        console.error("Get monthly dues error:", error.message);

        res.status(500).json({
            success: false,
            message: "Server error while fetching monthly dues"
        });
    }
};

module.exports = {
    getMonthlyDues
};
