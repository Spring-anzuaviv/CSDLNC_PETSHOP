import express from 'express';
import { getMembership } from '../controllers/membershipController.js';

const router = express.Router();

router.get('/customer/:id', getMembership);

export default router;
