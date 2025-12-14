//Routes đăng nhập, đăng ký
// routes/authRoutes.js
const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController.js");
const authMiddleware = require("../middleware/authMiddleware.js");

// Đăng ký & đăng nhập
//router.post("/register", authController.register);
router.post("/login", authController.login);

// Lấy user hiện tại (cần token)
router.get("/me", authMiddleware, authController.getCurrentUser);

// Logout (option, hoặc chỉ xoá token ở client)
router.post("/logout", authMiddleware, authController.logout);

module.exports = router;
