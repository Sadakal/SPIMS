import express from 'express';
import { list, create, update, remove } from '../controllers/sparePartsController.js';
import { authenticate, authorize } from '../middlewares/authMiddleware.js';

const router = express.Router();

// Public list
router.get('/', list);

// Supplier-only CRUD
router.post('/', authenticate, authorize('SUPPLIER'), create);
router.put('/:sparePart_Id', authenticate, authorize('SUPPLIER'), update);
router.delete('/:sparePart_Id', authenticate, authorize('SUPPLIER'), remove);

export default router;


