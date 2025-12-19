import express from 'express';
import {getAllBranches, getTopCustomers, getBranchStats, getBranchMembershipStats, getMembershipStats, updateMembershipTiers, giftVounchers } from '../controllers/branchControllers.js';

const router = express.Router();
router.get("/", getAllBranches);
router.get('/company/membership-stats', getMembershipStats);
router.get('/:branchId/stats', getBranchStats);
router.get('/:branchId/membership-stats', getBranchMembershipStats);
router.get('/:branchId/stats/customers', getTopCustomers);
router.post("/update-tiers", updateMembershipTiers);
router.post('/gift-vouchers', giftVounchers);
export default router;
