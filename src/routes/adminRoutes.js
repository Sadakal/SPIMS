import express from 'express';
import { authenticate, authorize } from '../middlewares/authMiddleware.js';
import * as AdminCtrl from '../controllers/adminController.js';

const router = express.Router();

// Create first admin (protect this route later as needed)
router.post('/', authenticate, authorize('ADMIN'), AdminCtrl.createAdmin);
router.get('/', authenticate, authorize('ADMIN'), AdminCtrl.listAdmins);
router.put('/:admin_Id', authenticate, authorize('ADMIN'), AdminCtrl.updateAdmin);
router.delete('/:admin_Id', authenticate, authorize('ADMIN'), AdminCtrl.deleteAdmin);

// Users managed by admin
router.get('/users', authenticate, authorize('ADMIN'), AdminCtrl.listUsers);
router.post('/users', authenticate, authorize('ADMIN'), AdminCtrl.createUser);
router.put('/users/:user_Id', authenticate, authorize('ADMIN'), AdminCtrl.updateUser);
router.delete('/users/:user_Id', authenticate, authorize('ADMIN'), AdminCtrl.deleteUser);

// Suppliers managed by admin
router.get('/suppliers', authenticate, authorize('ADMIN'), AdminCtrl.listSuppliers);
router.post('/suppliers', authenticate, authorize('ADMIN'), AdminCtrl.createSupplier);
router.put('/suppliers/:supplier_Id', authenticate, authorize('ADMIN'), AdminCtrl.updateSupplier);
router.delete('/suppliers/:supplier_Id', authenticate, authorize('ADMIN'), AdminCtrl.deleteSupplier);

// Spare parts managed by admin
router.get('/spareparts', authenticate, authorize('ADMIN'), AdminCtrl.listSpareParts);
router.post('/spareparts', authenticate, authorize('ADMIN'), AdminCtrl.createSparePart);
router.put('/spareparts/:sparePart_Id', authenticate, authorize('ADMIN'), AdminCtrl.updateSparePart);
router.delete('/spareparts/:sparePart_Id', authenticate, authorize('ADMIN'), AdminCtrl.deleteSparePart);
router.post('/spareparts/adjust-stock', authenticate, authorize('ADMIN'), AdminCtrl.adjustStock);

// Requests to suppliers by admin
router.post('/requests', authenticate, authorize('ADMIN'), AdminCtrl.sendRequest);
router.get('/requests', authenticate, authorize('ADMIN'), AdminCtrl.listRequests);
router.patch('/requests/:request_id', authenticate, authorize('ADMIN'), AdminCtrl.updateRequest);

// Orders oversight
router.get('/orders', authenticate, authorize('ADMIN'), AdminCtrl.listOrders);
router.get('/orders/:orderId', authenticate, authorize('ADMIN'), AdminCtrl.getOrder);
router.post('/orders/:orderId/approve', authenticate, authorize('ADMIN'), AdminCtrl.approveOrder);
router.post('/orders/:orderId/reject', authenticate, authorize('ADMIN'), AdminCtrl.rejectOrder);

export default router;


