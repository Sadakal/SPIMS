import express from 'express';
import { authenticate, authorize } from '../middlewares/authMiddleware.js';
import { getMyProfile, createOrUpdateProfile, softDeleteProfile, approveSparePart, rejectRequest, partialFulfillment, getMyRequests } from '../controllers/suppliersController.js';

const router = express.Router();

router.use(authenticate, authorize('SUPPLIER'));

router.get('/me', getMyProfile);
router.put('/me', createOrUpdateProfile);
router.delete('/me', softDeleteProfile);

router.get('/requests', getMyRequests);
router.post('/approve-sparepart', approveSparePart);
router.post('/reject-request', rejectRequest);
router.patch('/orders/details/:orderDetailsID/partial', partialFulfillment);

export default router;


