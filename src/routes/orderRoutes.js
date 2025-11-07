import express from 'express';
import { authenticate, authorize } from '../middlewares/authMiddleware.js';
import * as OrdersCtrl from '../controllers/ordersController.js';

const router = express.Router();

router.use(authenticate, authorize('USER'));

router.post('/', OrdersCtrl.create);
router.post('/:orderId/details', OrdersCtrl.addDetail);
router.get('/mine', OrdersCtrl.myOrders);
router.get('/:orderId', OrdersCtrl.getById);
router.patch('/details/:orderDetailsID', OrdersCtrl.updateQuantity);
router.delete('/:orderId', OrdersCtrl.remove);

export default router;


