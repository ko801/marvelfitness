
const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema(
    {
        member: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Member",
            required: true
        },

        amount: {
            type: Number,
            required: true,
            min: 0
        },

        paymentMethod: {
            type: String,
            enum: ["Cash", "UPI", "Card", "Online"],
            required: true
        },

        paymentDate: {
            type: Date,
            default: Date.now
        },

        status: {
            type: String,
            enum: ["Paid", "Pending", "Failed"],
            default: "Pending"
        },

        transactionId: {
            type: String,
            trim: true
        },

        description: {
            type: String,
            trim: true
        }
    },
    {
        timestamps: true
    }
);

const Payment = mongoose.model("Payment", paymentSchema);

module.exports = Payment;
