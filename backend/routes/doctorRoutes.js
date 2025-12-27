import express from "express";
import * as doctorController from "../controllers/doctorController.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// Tất cả các route này đều cần đăng nhập (authMiddleware)
// Có thể thêm middleware check role 'veterinarian' nếu muốn chặt chẽ hơn

// --- Nhóm 1: Thú cưng & Bệnh án ---
router.get("/pets", authMiddleware, doctorController.searchPets);
router.get("/pets/:id/history", authMiddleware, doctorController.getPetHistory);

// --- Nhóm 2: Phiếu Khám Bệnh ---
router.get("/exams", authMiddleware, doctorController.searchExamRecords);
router.get("/exams/:id", authMiddleware, doctorController.getExamRecordDetail);
router.put("/exams/:id", authMiddleware, doctorController.updateExamRecord);

// --- Nhóm 3: Tiêm phòng & Vắc-xin ---
router.get("/vaccines", authMiddleware, doctorController.searchVaccines);
router.get("/vaccination-records", authMiddleware, doctorController.searchVaccinationRecords); // <-- THÊM MỚI
router.get("/vaccination-records/:id", authMiddleware, doctorController.getVaccinationRecordDetail);
router.post("/vaccination-records/item", authMiddleware, doctorController.addVaccineItem);
router.delete("/vaccination-records/item", authMiddleware, doctorController.deleteVaccineItem);
router.post("/prescriptions", authMiddleware, doctorController.createPrescription);

export default router;