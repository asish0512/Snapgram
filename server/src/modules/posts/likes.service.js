import { publish } from '../../lib/events.js';
import { prisma } from '../../lib/prisma.js';
import { AppError } from '../../utils/AppError.js';

// Liking a post twice changes nothing, so a double click is harmless.
export async function like(userId, postId) {
  const post = await prisma.post.findUnique({ where: { id: postId }, select: { authorId: true } });
  if (!post) throw new AppError(404, 'Post not found');
  try {
    const { count } = await prisma.like.createMany({ data: [{ userId, postId }], skipDuplicates: true });
    if (count) await publish('post.liked', { userId, postId, postAuthorId: post.authorId });
  } catch (err) {
    if (err.code === 'P2003') throw new AppError(404, 'Post not found'); // deleted a moment ago
    throw err;
  }
  return getState(postId, true);
}

export async function unlike(userId, postId) {
  await prisma.like.deleteMany({ where: { userId, postId } });
  await publish('post.unliked', { userId, postId });
  return getState(postId, false);
}

async function getState(postId, isLiked) {
  return { isLiked, likeCount: await prisma.like.count({ where: { postId } }) };
}

// Which of these posts has the viewer liked? Returns a Set of ids.
export async function getLikedIds(viewerId, postIds) {
  if (!viewerId || !postIds.length) return new Set();
  const rows = await prisma.like.findMany({
    where: { userId: viewerId, postId: { in: postIds } },
    select: { postId: true },
  });
  return new Set(rows.map((row) => row.postId));
}
