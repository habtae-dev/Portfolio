import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import { loginLimiter } from '../middleware/rateLimit.js';
import * as c from '../controllers/auth.controller.js';

const r = Router();
r.post('/login', loginLimiter, c.login);
r.get('/me', protect, c.me);
r.put('/password', protect, c.changePassword);
export default r;
