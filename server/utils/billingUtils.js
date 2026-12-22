
const Payment = require("../models/payment");

// Add months consistently using UTC dates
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

// Round money to 2 decimal places
const roundMoney = (amount) => {
    return Math.round((amount + Number.EPSILON) * 100) / 100;
};

// Get billing interval
const getBillingInterval = (membershipPlan) => {
    if (membershipPlan === "Monthly") return 1;
    if (membershipPlan === "Quarterly") return 3;
    if (membershipPlan === "Yearly") return 12;

    return 0;
};

// Calculate member billing dues
const calculateMemberDues = async (member, today = new Date()) => {
    const interval = getBillingInterval(member.membershipPlan);

    if (!interval || !member.startDate) {
        return {
            dues: [],
            billingPeriods: [],
            totalPending: 0,
            monthlyPending: 0,
            fullyPaidPeriods: 0
        };
    }

    const payments = await Payment.find({
        member: member._id,
        status: "Paid"
    }).select("billingAllocations");

    const dues = [];
    const billingPeriods = [];

    let totalPending = 0;
    let fullyPaidPeriods = 0;

    let periodStart = new Date(member.startDate);

    while (periodStart <= today) {
        const periodEnd = addMonths(periodStart, interval);

        let paidAmount = 0;

        payments.forEach((payment) => {
            (payment.billingAllocations || []).forEach((allocation) => {
                const allocationStart = new Date(
                    allocation.billingPeriodStart
                );

                const allocationEnd = new Date(
                    allocation.billingPeriodEnd
                );

                if (
                    allocationStart.getTime() === periodStart.getTime() &&
                    allocationEnd.getTime() === periodEnd.getTime()
                ) {
                    paidAmount += Number(allocation.amount);
                }
            });
        });

        paidAmount = roundMoney(paidAmount);

        const totalAmount = Number(member.amount);

        const pendingAmount = roundMoney(
            Math.max(0, totalAmount - paidAmount)
        );

        const fullyPaid = totalAmount > 0 && pendingAmount === 0;

        const period = {
            memberId: member._id,
            memberName: member.name,
            billingPeriodStart: new Date(periodStart),
            billingPeriodEnd: new Date(periodEnd),
            totalAmount,
            paidAmount,
            pendingAmount,
            fullyPaid
        };

        billingPeriods.push(period);

        if (fullyPaid) {
            fullyPaidPeriods++;
        }

        if (pendingAmount > 0) {
            dues.push({
                ...period,
                phone: member.phone,
                membershipPlan: member.membershipPlan,
                status: paidAmount > 0 ? "Partially Paid" : "Unpaid"
            });

            totalPending += pendingAmount;
        }

        periodStart = periodEnd;
    }

    return {
        dues,
        billingPeriods,
        totalPending: roundMoney(totalPending),
        fullyPaidPeriods
    };
};

module.exports = {
    addMonths,
    roundMoney,
    getBillingInterval,
    calculateMemberDues
};
