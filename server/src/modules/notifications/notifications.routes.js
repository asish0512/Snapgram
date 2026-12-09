import { Router } from 'express';
import * as ctrl from './notifications.controller.js';
import { requireAuth } from '../../middleware/auth.js';

const router = Router();

router.use(requireAuth);
router.get('/', ctrl.list);
router.get('/unread-count', ctrl.unreadCount);
router.post('/read', ctrl.markRead);

export default router;
