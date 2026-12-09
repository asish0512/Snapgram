import { createPostSchema } from './posts.schemas.js';
import * as postsService from './posts.service.js';

export async function create(req, res) {
  const { caption } = createPostSchema.parse(req.body ?? {});
  const images = (req.files ?? []).map((file) => file.buffer);
  const post = await postsService.createPost({ authorId: req.userId, caption, images });
  res.status(201).json({ post });
}
