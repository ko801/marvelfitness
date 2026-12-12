
const express = require("express");
const router = express.Router();

const {
    markAttendance,
    getAllAttendance,
    checkOutMember
} = require("../controllers/attendanceController");

const { protect } = require("../middleware/authMiddleware");

router.post("/", protect, markAttendance);

router.get("/", protect, getAllAttendance);

router.put("/checkout", protect, checkOutMember);

module.exports = router;
