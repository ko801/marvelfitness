const express = require("express");
const router = express.Router();

const authController = require("../controllers/authController");
const authMiddleware = require("../middleware/authMiddleware");

if (
    typeof authController.loginUser !== "function" ||
    typeof authController.changePassword !== "function" ||
    typeof authController.forgotPassword !== "function" ||
    typeof authController.resetPassword !== "function" ||
    typeof authMiddleware.protect !== "function"
) {
    throw new Error("Auth controller or middleware export is missing!");
}

router.post("/login", authController.loginUser);
router.post("/forgot-password", authController.forgotPassword);
router.post("/reset-password/:token", authController.resetPassword);
router.put(
    "/change-password",
    authMiddleware.protect,
    authController.changePassword
);

module.exports = router;
