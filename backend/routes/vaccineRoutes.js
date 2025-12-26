import express from 'express';
import { searchPackages, getPackageDetail, registerPackage, getCustomerPackages } from '../controllers/vaccineController.js';

const router = express.Router();

router.get('/', searchPackages);
router.get('/:id', getPackageDetail);
router.post('/register', registerPackage);
router.get('/customer/:id', getCustomerPackages);

export default router;
