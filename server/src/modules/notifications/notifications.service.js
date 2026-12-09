import { prisma } from '../../lib/prisma.js';
import { afterCursor, toPage } from '../../utils/pagination.js';
import * as posts from '../posts/posts.service.js';
import * as comments from '../posts/comments.service.js';
import * as follows from '../users/follows.service.js';
import * as users from '../users/users.service.js';

const PAGE_SIZE = 20;

// key identifies the action, so repeating it doesn't notify twice.
export async function notify({ key, type, recipientId, actorId, postId, commentId }) {
  if (recipientId === actorId) return; // liking or commenting on your own post
  await prisma.notification.createMany({
    data: [{ key, type, recipientId, actorId, postId, commentId }],
    skipDuplicates: true,
  });
}

export async function withdraw(key) {
  await prisma.notification.deleteMany({ where: { key } });
}

export function countUnread(recipientId) {
  return prisma.notification.count({ where: { recipientId, readAt: null } });
}

// Only up to the newest one the user was shown, so any that arrive meanwhile stay unread.
export async function markRead(recipientId, upTo) {
  await prisma.notification.updateMany({
    where: { recipientId, readAt: null, createdAt: { lte: upTo } },
    data: { readAt: new Date() },
  });
}

export async function list(recipientId, cursor) {
  const found = await prisma.notification.findMany({
    where: { recipientId, ...afterCursor(cursor) },
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    take: PAGE_SIZE + 1,
  });
  const { rows, nextCursor } = toPage(found, PAGE_SIZE);
  const ids = (field) => rows.map((row) => row[field]).filter(Boolean);

  const [actors, followedIds, covers, texts] = await Promise.all([
    users.getMapByIds(ids('actorId')),
    follows.getFollowedIds(recipientId, ids('actorId')),
    posts.getCoverUrls(ids('postId')),
    comments.getTexts(ids('commentId')),
  ]);
  return {
    items: rows
      .filter((row) => actors.has(row.actorId)) // the account may have just been deleted
      .map((row) => ({
        id: row.id,
        type: row.type,
        createdAt: row.createdAt,
        isRead: row.readAt !== null,
        actor: { ...actors.get(row.actorId), isFollowing: followedIds.has(row.actorId) },
        post: row.postId && { id: row.postId, coverUrl: covers.get(row.postId) },
        commentText: texts.get(row.commentId),
      })),
    nextCursor,
  };
}
