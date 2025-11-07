import express from 'express';

import authRoutes from './authRoutes.js';
import userRoutes from './userRoutes.js';
import supplierRoutes from './supplierRoutes.js';
import sparePartRoutes from './sparePartRoutes.js';
import orderRoutes from './orderRoutes.js';
import adminRoutes from './adminRoutes.js';

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/suppliers', supplierRoutes);
router.use('/spareparts', sparePartRoutes);
router.use('/orders', orderRoutes);
router.use('/admin', adminRoutes);

export default router;


