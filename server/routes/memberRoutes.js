const express = require("express");
const router = express.Router();

const {
    addMember,
    getAllMembers,
    updateMember,
    deleteMember
} = require("../controllers/memberController");


const { protect } = require("../middleware/authMiddleware");

router.post("/", protect, addMember);
router.get("/", protect, getAllMembers);
router.put("/:id", protect, updateMember);
router.delete("/:id", protect, deleteMember);

module.exports = router;