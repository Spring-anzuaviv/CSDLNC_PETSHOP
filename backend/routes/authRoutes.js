//Routes đăng nhập, đăng ký
// routes/authRoutes.js
import express from 'express'
import express from "express";
import * as authController from "../controllers/authController.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();
import { getCurrentUser, login, logout } from '../controllers/authController.js';
import authMiddleware from '../middleware/authMiddleware.js';
// Đăng ký & đăng nhập
//router.post("/register", authController.register);
router.post("/login", login);

// Lấy user hiện tại (cần token)
router.get("/me", authMiddleware, getCurrentUser);

// Logout (option, hoặc chỉ xoá token ở client)
router.post("/logout", authMiddleware, logout);

router.post("/login", authController.login);
router.get("/me", authMiddleware, authController.getCurrentUser);
router.post("/logout", authMiddleware, authController.logout);

export default router;
