import { Router } from 'express';
import * as ctrl from './posts.controller.js';
import { optionalAuth, requireAuth } from '../../middleware/auth.js';
import { rateLimit } from '../../middleware/rateLimit.js';
import { uploadImages } from '../media/media.upload.js';

const router = Router();

// Image processing is expensive, so cap it at 60 posts per hour per IP.
const createLimiter = rateLimit({ name: 'create-post', limit: 60, windowSeconds: 60 * 60 });
const likeLimiter = rateLimit({ name: 'like', limit: 600, windowSeconds: 60 * 60 });
const commentLimiter = rateLimit({ name: 'comment', limit: 120, windowSeconds: 60 * 60 });

router.post('/', requireAuth, createLimiter, uploadImages, ctrl.create);
router.get('/:postId', optionalAuth, ctrl.get);
router.delete('/:postId', requireAuth, ctrl.remove);

router.put('/:postId/like', requireAuth, likeLimiter, ctrl.like);
router.delete('/:postId/like', requireAuth, likeLimiter, ctrl.unlike);

router.get('/:postId/comments', optionalAuth, ctrl.listComments);
router.post('/:postId/comments', requireAuth, commentLimiter, ctrl.addComment);
router.delete('/:postId/comments/:commentId', requireAuth, ctrl.deleteComment);

export default router;
