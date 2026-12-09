import { listPostsSchema, updateProfileSchema } from './users.schemas.js';
import * as users from './users.service.js';
import * as posts from '../posts/posts.service.js';
import { AppError } from '../../utils/AppError.js';

export async function getProfile(req, res) {
  const user = await users.getByUsername(req.params.username);
  const [postCount, follows] = await Promise.all([
    posts.countByAuthor(user.id),
    users.getFollowCounts(user.id),
  ]);
  res.json({
    profile: { ...user, isMe: user.id === req.userId, counts: { posts: postCount, ...follows } },
  });
}

export async function listPosts(req, res) {
  const { cursor } = listPostsSchema.parse(req.query);
  const user = await users.getByUsername(req.params.username);
  res.json(await posts.listByAuthor(user.id, cursor));
}

export async function updateMe(req, res) {
  const input = updateProfileSchema.parse(req.body ?? {});
  res.json({ user: await users.updateUser(req.userId, input) });
}

export async function setMyAvatar(req, res) {
  if (!req.file) throw new AppError(400, 'Choose a photo');
  res.json({ user: await users.setAvatar(req.userId, req.file.buffer) });
}

export async function removeMyAvatar(req, res) {
  res.json({ user: await users.setAvatar(req.userId, null) });
}
