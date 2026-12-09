import { createCommentSchema, createPostSchema } from './posts.schemas.js';
import * as postsService from './posts.service.js';
import * as likes from './likes.service.js';
import * as comments from './comments.service.js';
import { pageQuerySchema } from '../../utils/pagination.js';

export async function create(req, res) {
  const { caption } = createPostSchema.parse(req.body ?? {});
  const images = (req.files ?? []).map((file) => file.buffer);
  const post = await postsService.createPost({ authorId: req.userId, caption, images });
  res.status(201).json({ post });
}

export async function get(req, res) {
  res.json({ post: await postsService.getPost(req.params.postId, req.userId) });
}

export async function remove(req, res) {
  await postsService.deletePost(req.params.postId, req.userId);
  res.status(204).end();
}

export async function like(req, res) {
  res.json(await likes.like(req.userId, req.params.postId));
}

export async function unlike(req, res) {
  res.json(await likes.unlike(req.userId, req.params.postId));
}

export async function listComments(req, res) {
  const { cursor } = pageQuerySchema.parse(req.query);
  res.json(await comments.listComments(req.params.postId, { cursor, viewerId: req.userId }));
}

export async function addComment(req, res) {
  const { text } = createCommentSchema.parse(req.body ?? {});
  const comment = await comments.addComment({ postId: req.params.postId, authorId: req.userId, text });
  res.status(201).json({ comment });
}

export async function deleteComment(req, res) {
  const { postId, commentId } = req.params;
  await comments.deleteComment({ postId, commentId, userId: req.userId });
  res.status(204).end();
}
