
const express = require("express");
const router = express.Router();

console.log("Loading authRoutes.js...");

const authController = require("../controllers/authController");
const authMiddleware = require("../middleware/authMiddleware");

console.log("Controller functions:", {
    loginUser: typeof authController.loginUser,
    changePassword: typeof authController.changePassword,
    forgotPassword: typeof authController.forgotPassword,
    resetPassword: typeof authController.resetPassword
});

console.log("Middleware functions:", {
    protect: typeof authMiddleware.protect
});

// Check missing functions
if (
    typeof authController.loginUser !== "function" ||
    typeof authController.changePassword !== "function" ||
    typeof authController.forgotPassword !== "function" ||
    typeof authController.resetPassword !== "function" ||
    typeof authMiddleware.protect !== "function"
) {
    throw new Error("Auth controller or middleware export is missing!");
}

// Routes
router.post("/login", authController.loginUser);
router.post("/forgot-password", authController.forgotPassword);
router.post("/reset-password/:token", authController.resetPassword);
router.put(
    "/change-password",
    authMiddleware.protect,
    authController.changePassword
);

console.log("Auth routes loaded successfully.");

module.exports = router;
