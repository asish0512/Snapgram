import { Router } from 'express';
import * as ctrl from './feed.controller.js';
import { requireAuth } from '../../middleware/auth.js';

const router = Router();

router.get('/', requireAuth, ctrl.getFeed);

export default router;
