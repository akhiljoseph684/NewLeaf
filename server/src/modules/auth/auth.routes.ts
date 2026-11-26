import express from 'express';
import { login, logout, me } from './auth.controller.js';
import rateLimit from 'express-rate-limit';
import { ENV } from '../../config/env.js';

const router = express.Router();

// Rate limiter for login attempts (5 per minute per IP)
const loginLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 5,
  message: 'Too many login attempts, please try again later',
});

router.post('/login', loginLimiter, login);
router.post('/logout', logout);
router.get('/me', me);

export default router;
