//Routes đăng nhập, đăng ký
// routes/authRoutes.js
import express from "express";
import * as authController from "../controllers/authController.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/login", authController.login);
router.get("/me", authMiddleware, authController.getCurrentUser);
router.post("/logout", authMiddleware, authController.logout);

export default router;
