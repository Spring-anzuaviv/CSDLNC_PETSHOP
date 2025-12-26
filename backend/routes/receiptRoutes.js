import express from 'express';
import { getExamReceipts, getVaccineReceipts } from '../controllers/receiptController.js';

const router = express.Router();

router.get('/customer/:id/exam', getExamReceipts);
router.get('/customer/:id/vaccine', getVaccineReceipts);

export default router;
