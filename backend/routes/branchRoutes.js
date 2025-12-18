import express from 'express';
import { getTopCustomers, getBranchStats, getAllBranches } from '../controllers/branchControllers.js';

const router = express.Router();

// Get all branches
router.get("/", getAllBranches);

router.get('/:branchId/stats', getBranchStats);
router.post('/:branchId/stats/customers', getTopCustomers);

export default router;
