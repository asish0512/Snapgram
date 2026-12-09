import { updateProfileSchema } from './users.schemas.js';
import * as users from './users.service.js';
import * as follows from './follows.service.js';
import * as posts from '../posts/posts.service.js';
import { AppError } from '../../utils/AppError.js';
import { pageQuerySchema } from '../../utils/pagination.js';

export async function getProfile(req, res) {
  const user = await users.getByUsername(req.params.username);
  const [postCount, followCounts, followedIds] = await Promise.all([
    posts.countByAuthor(user.id),
    follows.getCounts(user.id),
    follows.getFollowedIds(req.userId, [user.id]),
  ]);
  res.json({
    profile: {
      ...user,
      isMe: user.id === req.userId,
      isFollowing: followedIds.has(user.id),
      counts: { posts: postCount, ...followCounts },
    },
  });
}

// Both respond with the new state, so the page can update without reloading the profile.
export async function follow(req, res) {
  const user = await users.getByUsername(req.params.username);
  await follows.follow(req.userId, user.id);
  res.json({ isFollowing: true, followers: (await follows.getCounts(user.id)).followers });
}

export async function unfollow(req, res) {
  const user = await users.getByUsername(req.params.username);
  await follows.unfollow(req.userId, user.id);
  res.json({ isFollowing: false, followers: (await follows.getCounts(user.id)).followers });
}

export async function listFollowers(req, res) {
  const { cursor } = pageQuerySchema.parse(req.query);
  const user = await users.getByUsername(req.params.username);
  res.json(await follows.listFollowers(user.id, { cursor, viewerId: req.userId }));
}

export async function listFollowing(req, res) {
  const { cursor } = pageQuerySchema.parse(req.query);
  const user = await users.getByUsername(req.params.username);
  res.json(await follows.listFollowing(user.id, { cursor, viewerId: req.userId }));
}

export async function listPosts(req, res) {
  const { cursor } = pageQuerySchema.parse(req.query);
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
