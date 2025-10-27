import express from 'express';
import { register, login, me } from '../controllers/authController.js';
import { authenticateToken, optionalAuth } from '../middleware/auth.js';

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.get('/me', optionalAuth, me);

export default router;