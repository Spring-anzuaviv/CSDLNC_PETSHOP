import express from 'express';
import { getSystemOverviewStats, getRevenueByTimeRange, updateMedicinePrice, updateVaccinePrice, getEachBranchStats, updateProductPrice, transferEmployee, getSystemEmployeesList, getSystemEmployeeTransfers } from '../controllers/companyController.js';
const router = express.Router();

router.get('/overview-stats', getSystemOverviewStats);
router.get('/branches-stats', getEachBranchStats);
router.get('/revenue/by-time-range', getRevenueByTimeRange);
router.get('/employees', getSystemEmployeesList);
router.get('/staff-transfers', getSystemEmployeeTransfers);
router.put('/products/:productId/price', updateProductPrice);
router.put('/medicines/:medicineId/price', updateMedicinePrice);
router.put('/vaccines/:vaccineId/price', updateVaccinePrice);
router.put('/employees/transfer', transferEmployee);

export default router;