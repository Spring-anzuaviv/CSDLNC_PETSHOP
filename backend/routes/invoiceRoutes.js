import express from 'express';
import { getCustomerInvoices, getInvoiceTickets, getTicketDetails } from '../controllers/invoiceController.js';

const router = express.Router();

router.get('/customer/:id', getCustomerInvoices);
router.get('/:invoiceId/tickets', getInvoiceTickets);
router.get('/tickets/:ticketId', getTicketDetails);

export default router;
