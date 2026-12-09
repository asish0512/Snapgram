import { Router } from 'express';
import * as ctrl from './posts.controller.js';
import { requireAuth } from '../../middleware/auth.js';
import { rateLimit } from '../../middleware/rateLimit.js';
import { uploadImages } from '../media/media.upload.js';

const router = Router();

// Image processing is expensive, so cap it at 60 posts per hour per IP.
const createLimiter = rateLimit({ name: 'create-post', limit: 60, windowSeconds: 60 * 60 });

router.post('/', requireAuth, createLimiter, uploadImages, ctrl.create);

export default router;
