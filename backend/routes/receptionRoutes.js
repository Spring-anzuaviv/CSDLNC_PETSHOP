import express from 'express';
import {
    getPendingAppointments,
    confirmAppointment,
    searchCustomer,
    getPetsByCustomer,
    searchVaccines,
    getVaccinePackages,
    createTicketFromAppointment
} from '../controllers/receptionController.js';
import { createPurchaseReceipt } from '../controllers/receptionController.js';
import {
    getProductDetails,
    getVaccineDetails,
    getDrugDetails
} from '../controllers/receptionController.js';
import { addLoyaltyPoints } from '../controllers/receptionController.js';

const router = express.Router();

// TT1: Danh sách lịch hẹn
router.get('/:id/appointments', getPendingAppointments);

// TT2: Xác nhận lịch hẹn
router.put('/appointments/:appointmentId/confirm', confirmAppointment);

// TT3: Tra cứu khách hàng
router.get('/customers/search', searchCustomer);

// TT4: Lấy thú cưng theo khách hàng
router.get('/customers/:customerId/pets', getPetsByCustomer);

// TT5: Tra cứu vacxin
router.get('/:id/vaccines', searchVaccines);

// TT6: Danh sách gói tiêm
router.get('/vaccine-packages', getVaccinePackages);

// TT7: Tạo phiếu từ lịch hẹn
router.post('/appointments/:appointmentId/create-ticket', createTicketFromAppointment);

router.post('/purchase-receipts', createPurchaseReceipt);

router.get("/:id/products", getProductDetails);

router.get("/:id/drugs", getDrugDetails);

export default router;