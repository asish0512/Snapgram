import { Router } from 'express';
import * as ctrl from './users.controller.js';
import { optionalAuth, requireAuth } from '../../middleware/auth.js';
import { rateLimit } from '../../middleware/rateLimit.js';
import { uploadAvatar } from '../media/media.upload.js';

const router = Router();

const avatarLimiter = rateLimit({ name: 'avatar', limit: 30, windowSeconds: 60 * 60 });
const followLimiter = rateLimit({ name: 'follow', limit: 300, windowSeconds: 60 * 60 });

// "me" can't clash with a real profile: usernames have at least 3 characters.
router.patch('/me', requireAuth, ctrl.updateMe);
router.put('/me/avatar', requireAuth, avatarLimiter, uploadAvatar, ctrl.setMyAvatar);
router.delete('/me/avatar', requireAuth, ctrl.removeMyAvatar);

router.get('/:username', optionalAuth, ctrl.getProfile);
router.get('/:username/posts', ctrl.listPosts);
router.get('/:username/followers', optionalAuth, ctrl.listFollowers);
router.get('/:username/following', optionalAuth, ctrl.listFollowing);
router.put('/:username/follow', requireAuth, followLimiter, ctrl.follow);
router.delete('/:username/follow', requireAuth, followLimiter, ctrl.unfollow);

export default router;
