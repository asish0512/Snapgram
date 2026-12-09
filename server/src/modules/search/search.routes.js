import { Router } from 'express';
import * as ctrl from './search.controller.js';
import { requireAuth } from '../../middleware/auth.js';
import { rateLimit } from '../../middleware/rateLimit.js';

const router = Router();

// Generous, because searching as you type sends several requests per search.
const searchLimiter = rateLimit({ name: 'search', limit: 120, windowSeconds: 60 });

router.get('/users', requireAuth, searchLimiter, ctrl.searchUsers);

export default router;
