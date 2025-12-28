import express from "express";
import * as customerController from "../controllers/customerController.js";
import authMiddleware from "../middleware/authMiddleware.js"; 

const router = express.Router();

router.get("/:id", authMiddleware, customerController.getProfile);
router.put("/profile", authMiddleware, customerController.updateProfile);
router.get("/:id/pets/suggest", authMiddleware, customerController.getPetSuggestionsByCustomer);
router.get("/:id/pets", authMiddleware, customerController.getPetsByCustomer);
router.post("/:id/pets", authMiddleware, customerController.addPet);
router.get("/:id/appointments/suggest", authMiddleware, customerController.suggestServiceTypes);
router.get("/:id/appointments", authMiddleware, customerController.searchAppointments);

// Review routes
router.get("/:id/reviewable-tickets", authMiddleware, customerController.getReviewableTickets);
router.get("/tickets/:ticketId/employees", authMiddleware, customerController.getTicketEmployees);
router.post("/:id/reviews", authMiddleware, customerController.submitReview);

// Dashboard stats
router.get("/:id/dashboard-stats", authMiddleware, customerController.getDashboardStats);

export default router;

