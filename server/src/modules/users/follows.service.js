import { publish } from '../../lib/events.js';
import { prisma } from '../../lib/prisma.js';
import { AppError } from '../../utils/AppError.js';
import { afterCursor, toPage } from '../../utils/pagination.js';
import { listedUserSelect } from './users.service.js';

const PAGE_SIZE = 20;

// Following someone you already follow changes nothing, so a double click is harmless.
export async function follow(followerId, followingId) {
  if (followerId === followingId) throw new AppError(400, 'You can\'t follow yourself');
  try {
    const { count } = await prisma.follow.createMany({ data: [{ followerId, followingId }], skipDuplicates: true });
    if (count) await publish('user.followed', { followerId, followingId });
  } catch (err) {
    if (err.code === 'P2003') throw new AppError(404, 'User not found'); // an account was just deleted
    throw err;
  }
}

export async function unfollow(followerId, followingId) {
  await prisma.follow.deleteMany({ where: { followerId, followingId } });
  await publish('user.unfollowed', { followerId, followingId });
}

export async function getCounts(userId) {
  const [followers, following] = await Promise.all([
    prisma.follow.count({ where: { followingId: userId } }),
    prisma.follow.count({ where: { followerId: userId } }),
  ]);
  return { followers, following };
}

export async function getFollowingIds(userId) {
  const rows = await prisma.follow.findMany({ where: { followerId: userId }, select: { followingId: true } });
  return rows.map((row) => row.followingId);
}

// Which of these users does the viewer follow? Returns a Set of ids.
export async function getFollowedIds(viewerId, userIds) {
  if (!viewerId || !userIds.length) return new Set();
  const rows = await prisma.follow.findMany({
    where: { followerId: viewerId, followingId: { in: userIds } },
    select: { followingId: true },
  });
  return new Set(rows.map((row) => row.followingId));
}

// Adds what a list row needs to show the right follow button for this viewer.
export async function addViewerState(users, viewerId) {
  const followedIds = await getFollowedIds(viewerId, users.map((user) => user.id));
  return users.map((user) => ({
    ...user,
    isMe: user.id === viewerId,
    isFollowing: followedIds.has(user.id),
  }));
}

export const listFollowers = (userId, options) =>
  listPage({ ownKey: 'followingId', otherKey: 'followerId', relation: 'follower' }, userId, options);

export const listFollowing = (userId, options) =>
  listPage({ ownKey: 'followerId', otherKey: 'followingId', relation: 'following' }, userId, options);

// Most recent follows first.
async function listPage({ ownKey, otherKey, relation }, userId, { cursor, viewerId }) {
  const found = await prisma.follow.findMany({
    where: { [ownKey]: userId, ...afterCursor(cursor, otherKey) },
    orderBy: [{ createdAt: 'desc' }, { [otherKey]: 'desc' }],
    take: PAGE_SIZE + 1,
    select: { createdAt: true, [otherKey]: true, [relation]: { select: listedUserSelect } },
  });
  const { rows, nextCursor } = toPage(found, PAGE_SIZE, otherKey);
  const users = rows.map((row) => row[relation]);
  return { items: await addViewerState(users, viewerId), nextCursor };
}
