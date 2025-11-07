import express from 'express';
import { authenticate, authorize } from '../middlewares/authMiddleware.js';
import { getAllProducts, createOrder, getMyOrders, updateOrderQuantity, deleteMyOrder, deleteMyAccount } from '../controllers/usersController.js';

const router = express.Router();

// Public: view all products
router.get('/products', getAllProducts);

// Protected: user actions
router.use(authenticate, authorize('USER'));
router.post('/orders', createOrder);
router.get('/orders', getMyOrders);
router.patch('/orders/details/:orderDetailsID', updateOrderQuantity);
router.delete('/orders/:orderId', deleteMyOrder);
router.delete('/me', deleteMyAccount);

export default router;


