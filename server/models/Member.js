
const mongoose = require("mongoose");

const memberSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        phone: {
            type: String,
            required: true
        },

        gender: {
            type: String,
            enum: ["Male", "Female", "Other"],
            required: true
        },

        age: {
            type: Number,
            required: true,
            min: 14
        },

        membershipPlan: {
            type: String,
            enum: ["Monthly", "Quarterly", "Yearly"],
            required: true
        },

        startDate: {
            type: Date,
            default: Date.now
        },

        endDate: {
            type: Date,
            required: true
        },

        amount: {
            type: Number,
            required: true,
            min: 0
        },

        status: {
            type: String,
            enum: ["Active", "Expired"],
            default: "Active"
        }
    },
    {
        timestamps: true
    }
);

const Member = mongoose.model("Member", memberSchema);

module.exports = Member;
