import express from "express";
import * as customerController from "../controllers/customerController.js";
import authMiddleware from "../middleware/authMiddleware.js"; 

const router = express.Router();

router.get("/:id", authMiddleware, customerController.getProfile);
router.put("/profile", authMiddleware, customerController.updateProfile);

export default router;
