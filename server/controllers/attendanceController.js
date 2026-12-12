const Attendance = require("../models/attendence");

const Member = require("../models/Member");

// Mark member attendance (Check-in)
const markAttendance = async (req, res) => {
    try {
        const { memberId } = req.body;

        if (!memberId) {
            return res.status(400).json({
                success: false,
                message: "Please provide member ID"
            });
        }

        const member = await Member.findById(memberId);

        if (!member) {
            return res.status(404).json({
                success: false,
                message: "Member not found"
            });
        }

        // Check whether member already checked in today
        const today = new Date();
        const startOfDay = new Date(today);
        startOfDay.setHours(0, 0, 0, 0);

        const endOfDay = new Date(today);
        endOfDay.setHours(23, 59, 59, 999);

        const existingAttendance = await Attendance.findOne({
            member: memberId,
            date: {
                $gte: startOfDay,
                $lte: endOfDay
            }
        });

        if (existingAttendance) {
            return res.status(409).json({
                success: false,
                message: "Attendance already marked for today"
            });
        }

        const attendance = await Attendance.create({
            member: memberId
        });

        res.status(201).json({
            success: true,
            message: "Attendance marked successfully",
            attendance
        });

    } catch (error) {
        console.error("Mark attendance error:", error.message);

        res.status(500).json({
            success: false,
            message: "Server error while marking attendance"
        });
    }
};


 // Check-out member
const checkOutMember = async (req, res) => {
    try {
        const { memberId } = req.body;

        if (!memberId) {
            return res.status(400).json({
                success: false,
                message: "Please provide member ID"
            });
        }

        const today = new Date();
        const startOfDay = new Date(today);
        startOfDay.setHours(0, 0, 0, 0);

        const endOfDay = new Date(today);
        endOfDay.setHours(23, 59, 59, 999);

        const attendance = await Attendance.findOne({
            member: memberId,
            date: {
                $gte: startOfDay,
                $lte: endOfDay
            }
        });

        if (!attendance) {
            return res.status(404).json({
                success: false,
                message: "No attendance found for today"
            });
        }

        if (attendance.checkOut) {
            return res.status(409).json({
                success: false,
                message: "Member has already checked out"
            });
        }

        attendance.checkOut = new Date();
        await attendance.save();

        res.status(200).json({
            success: true,
            message: "Check-out successful",
            attendance
        });

    } catch (error) {
        console.error("Check-out error:", error.message);

        res.status(500).json({
            success: false,
            message: "Server error while checking out"
        });
    }
};


// Get all attendance records
const getAllAttendance = async (req, res) => {
    try {
        const attendance = await Attendance.find()
            .populate("member", "name email phone")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: attendance.length,
            attendance
        });

    } catch (error) {
        console.error("Get attendance error:", error.message);

        res.status(500).json({
            success: false,
            message: "Server error while fetching attendance"
        });
    }
};

module.exports = {
    markAttendance,
    getAllAttendance,
    checkOutMember
};
