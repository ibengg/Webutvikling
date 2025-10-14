// backend/src/routes/auth.ts
import { Router } from 'express';
import { authController } from '../controllers/authController';

const router = Router();

// Authentication routes
router.post('/login', authController.login);
router.post('/register', authController.register);
router.get('/verify', authController.verify);

export default router;