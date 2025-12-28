import express from 'express';
import {
    getPendingAppointments,
    confirmAppointment,
    cancelAppointment,
    searchCustomer,
    getPetsByCustomer,
    searchVaccines,
    getVaccinePackages,
    createMedicalTicket,
    createTicketFromAppointment,
    getCustomerInvoices,
    getUnpaidReceipts,
    getPendingCustomers,
    searchTicket,
    activateVaccination,
    activatePurchase,
    getMemberInfo,
    addLoyaltyPointsByInvoice,
    createFinalInvoice
} from '../controllers/receptionController.js';
import { createPurchaseReceipt } from '../controllers/receptionController.js';
import {
    getProductDetails,
    getVaccineDetails,
    getDrugDetails
} from '../controllers/receptionController.js';
import { addLoyaltyPoints } from '../controllers/receptionController.js';
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/invoices/pending-customers", getPendingCustomers);

router.post('/invoices/create', authMiddleware, createFinalInvoice);

// TT1: Danh sách lịch hẹn
router.get('/:id/appointments', getPendingAppointments);

// TT2: Xác nhận lịch hẹn
router.put('/appointments/:appointmentId/confirm', confirmAppointment);

// TT2.1: Hủy lịch hẹn ← MỚI
router.put('/appointments/:appointmentId/cancel', cancelAppointment);

// TT3: Tra cứu khách hàng
router.get('/customers/search', searchCustomer);

router.get('/tickets/search', searchTicket);

router.put("/tickets/activate-vaccination", activateVaccination);
router.put("/tickets/activate-purchase", activatePurchase);

// TT4: Lấy thú cưng theo khách hàng
router.get('/customers/:customerId/pets', getPetsByCustomer);

// TT5: Tra cứu vacxin
router.get('/:id/vaccines', searchVaccines);

// TT6: Danh sách gói tiêm
router.get('/vaccine-packages', getVaccinePackages);

// TT7: Tạo phiếu từ lịch hẹn
router.post('/appointments/:appointmentId/create-ticket', createTicketFromAppointment);

// TT7: Tạo phiếu khám từ lịch hẹn ← MỚI
router.post('/appointments/:appointmentId/medical-ticket', authMiddleware, createMedicalTicket);

router.post('/purchase-receipts', createPurchaseReceipt);

router.get("/:id/products", getProductDetails);

router.get("/:id/drugs", getDrugDetails);

router.get("/customers/:customerId/invoices", getCustomerInvoices);
router.get("/customers/:customerId/unpaid-receipts", getUnpaidReceipts);



export default router;