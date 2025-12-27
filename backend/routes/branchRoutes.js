import express from 'express';
import {getAllBranches, getTopCustomers, getBranchStats, getBranchMembershipStats, getMembershipStats, updateMembershipTiers, giftVounchers
    , getBranchEmployeesList, getBranchRevenue6Months, getBranchRevenueByService, addEmployeeToBranch, getBranchRevenueSummary,
    getEmployeeStats, findEmployees, findMedicines, findProducts, findVaccines,
    getBranchDoctorRevenueStats, getBranchProductRevenueStats, getBranchVaccinatedPets,
    getBranchInventoryStats, createPrescription, searchVaccinationRecords
 } from '../controllers/branchControllers.js';

const router = express.Router();
router.get("/", getAllBranches);
router.get('/company/membership-stats', getMembershipStats);
router.get('/:branchId/employees', getBranchEmployeesList);
router.get('/:branchId/stats', getBranchStats);
router.get('/:branchId/membership-stats', getBranchMembershipStats);
router.get('/:branchId/stats/customers', getTopCustomers);
router.get('/:branchId/employees-stats', getEmployeeStats);
router.get('/:branchId/revenue/6months', getBranchRevenue6Months);
router.get('/:branchId/revenue/by-service', getBranchRevenueByService);
router.get('/:branchId/revenue/summary', getBranchRevenueSummary);
router.get('/:branchId/employees/search', findEmployees);
router.get('/:branchId/medicines/search', findMedicines);
router.get('/:branchId/products/search', findProducts);
router.get('/:branchId/vaccines/search', findVaccines);
router.get('/:branchId/doctor-revenue-stats', getBranchDoctorRevenueStats);
router.get('/:branchId/product-revenue-stats', getBranchProductRevenueStats);
router.get('/:branchId/vaccinated-pets', getBranchVaccinatedPets);
router.get('/:branchId/inventory-stats', getBranchInventoryStats);
router.get('/:branchId/vaccination-records/search', searchVaccinationRecords);

router.post('/:branchId/prescription', createPrescription);
router.post('/:branchId/employees', addEmployeeToBranch);
router.post("/update-tiers", updateMembershipTiers);
router.post('/gift-vouchers', giftVounchers);

export default router;
