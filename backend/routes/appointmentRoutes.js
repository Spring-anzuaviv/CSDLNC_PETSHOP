import express from "express";
import * as appointmentController from "../controllers/appointmentController.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/doctors/:branchId", authMiddleware, appointmentController.getDoctorsByBranch);
router.get("/schedule/:doctorId", authMiddleware, appointmentController.getDoctorSchedule);
router.post("/", authMiddleware, appointmentController.createAppointment);

export default router;
