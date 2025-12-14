import express from 'express';
import { getTopCustomers, getBranchStats } from '../controllers/branchControllers.js';

const router = express.Router();

router.get('/:branchId/stats', getBranchStats);
router.post('/:branchId/stats/customers', getTopCustomers);

export default router;
