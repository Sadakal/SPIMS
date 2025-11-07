import express from 'express';
import { registerUser, registerSupplier, login } from '../controllers/authController.js';

const router = express.Router();

router.post('/register/user', registerUser);
router.post('/register/supplier', registerSupplier);
router.post('/login', login);

export default router;


