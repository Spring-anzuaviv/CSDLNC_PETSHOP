import express from 'express';
import { searchProducts, getProductDetail, registerPurchase } from '../controllers/productController.js';

const router = express.Router();

router.get('/', searchProducts);
router.get('/:id', getProductDetail);
router.post('/purchase', registerPurchase);

export default router;
