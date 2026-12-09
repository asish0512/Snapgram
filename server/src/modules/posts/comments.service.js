import { publish } from '../../lib/events.js';
import { prisma } from '../../lib/prisma.js';
import { AppError } from '../../utils/AppError.js';
import { afterCursor, toPage } from '../../utils/pagination.js';
import * as users from '../users/users.service.js';

const PAGE_SIZE = 20;
const commentSelect = { id: true, text: true, createdAt: true, authorId: true };

async function getPostAuthorId(postId) {
  const post = await prisma.post.findUnique({ where: { id: postId }, select: { authorId: true } });
  if (!post) throw new AppError(404, 'Post not found');
  return post.authorId;
}

// You can delete your own comments, and any comment on your own post.
const canDelete = (comment, postAuthorId, viewerId) =>
  Boolean(viewerId) && (viewerId === comment.authorId || viewerId === postAuthorId);

async function present(comments, postAuthorId, viewerId) {
  const authors = await users.getMapByIds(comments.map((comment) => comment.authorId));
  return comments
    .filter((comment) => authors.has(comment.authorId)) // the author may have just been deleted
    .map(({ authorId, ...comment }) => ({
      ...comment,
      author: authors.get(authorId),
      canDelete: canDelete({ authorId }, postAuthorId, viewerId),
    }));
}

// Newest first.
export async function listComments(postId, { cursor, viewerId }) {
  const postAuthorId = await getPostAuthorId(postId);
  const found = await prisma.comment.findMany({
    where: { postId, ...afterCursor(cursor) },
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    take: PAGE_SIZE + 1,
    select: commentSelect,
  });
  const { rows, nextCursor } = toPage(found, PAGE_SIZE);
  return { items: await present(rows, postAuthorId, viewerId), nextCursor };
}

// Returns a Map of comment id -> text.
export async function getTexts(ids) {
  const rows = await prisma.comment.findMany({ where: { id: { in: ids } }, select: { id: true, text: true } });
  return new Map(rows.map((row) => [row.id, row.text]));
}

export async function addComment({ postId, authorId, text }) {
  const postAuthorId = await getPostAuthorId(postId);
  let comment;
  try {
    comment = await prisma.comment.create({ data: { postId, authorId, text }, select: commentSelect });
  } catch (err) {
    if (err.code === 'P2003') throw new AppError(404, 'Post not found'); // deleted a moment ago
    throw err;
  }
  await publish('post.commented', { commentId: comment.id, postId, postAuthorId, authorId });
  const [presented] = await present([comment], postAuthorId, authorId);
  return presented;
}

export async function deleteComment({ postId, commentId, userId }) {
  const postAuthorId = await getPostAuthorId(postId);
  const comment = await prisma.comment.findFirst({ where: { id: commentId, postId }, select: commentSelect });
  if (!comment) throw new AppError(404, 'Comment not found');
  if (!canDelete(comment, postAuthorId, userId)) throw new AppError(403, 'You can\'t delete this comment');
  await prisma.comment.deleteMany({ where: { id: commentId } });
}
