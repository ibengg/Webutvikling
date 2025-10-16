import { Router } from 'express';
import { authController } from '../controllers/authController';

const router = Router();

// Authentication routes
router.post('/login', authController.login);
router.post('/register', authController.register);
router.get('/verify', authController.verify);
router.get('/profile', authController.profile);

export default router;
