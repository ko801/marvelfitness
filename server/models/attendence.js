
const mongoose = require("mongoose");

const attendanceSchema = new mongoose.Schema(
    {
        member: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Member",
            required: true
        },

        checkIn: {
            type: Date,
            default: Date.now
        },

        checkOut: {
            type: Date,
            default: null
        },

        date: {
            type: Date,
            default: Date.now
        },

        status: {
            type: String,
            enum: ["Present", "Absent"],
            default: "Present"
        }
    },
    {
        timestamps: true
    }
);

const Attendance = mongoose.model("Attendance", attendanceSchema);

module.exports = Attendance;
