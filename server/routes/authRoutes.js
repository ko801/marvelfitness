const express = require("express");
const router = express.Router();

const {
    registerOwner,
    loginUser
} = require("../controllers/authController");

// Owner registration
router.post("/register", registerOwner);

// User login
router.post("/login", loginUser);

module.exports = router;