import express from 'express';
import { getSystemOverviewStats, getRevenueByTimeRange, getEachBranchStats,  updateProductPrice, transferEmployee } from '../controllers/companyController.js';
const router = express.Router();

router.get('/overview-stats', getSystemOverviewStats);
router.get('/branches-stats', getEachBranchStats);
router.get('/revenue/by-time-range', getRevenueByTimeRange);
router.put('/products/:productId/price', updateProductPrice);
router.put('/employees/transfer', transferEmployee);

export default router;