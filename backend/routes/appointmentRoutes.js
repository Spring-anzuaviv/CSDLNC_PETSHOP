import express from "express";
import * as appointmentController from "../controllers/appointmentController.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", authMiddleware, appointmentController.createAppointment);

export default router;
