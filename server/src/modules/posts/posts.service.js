import { prisma } from '../../lib/prisma.js';
import { AppError } from '../../utils/AppError.js';
import { afterCursor, toPage } from '../../utils/pagination.js';
import * as likes from './likes.service.js';
import * as media from '../media/media.service.js';
import * as users from '../users/users.service.js';

const postSelect = {
  id: true,
  authorId: true,
  caption: true,
  createdAt: true,
  media: {
    select: { id: true, url: true, width: true, height: true },
    orderBy: { position: 'asc' },
  },
  _count: { select: { likes: true, comments: true } },
};

const GRID_PAGE_SIZE = 12;
const FEED_PAGE_SIZE = 10;
const newestFirst = [{ createdAt: 'desc' }, { id: 'desc' }];

// Turns rows read with postSelect into what the client shows: adds the author,
// the counts, and whether the viewer has liked each post.
async function present(rows, viewerId) {
  const [authors, likedIds] = await Promise.all([
    users.getMapByIds(rows.map((row) => row.authorId)),
    likes.getLikedIds(viewerId, rows.map((row) => row.id)),
  ]);
  return rows
    .filter((row) => authors.has(row.authorId)) // the author may have just been deleted
    .map(({ authorId, _count, ...post }) => ({
      ...post,
      author: authors.get(authorId),
      likeCount: _count.likes,
      commentCount: _count.comments,
      isLiked: likedIds.has(post.id),
    }));
}

export async function getPost(id, viewerId) {
  const row = await prisma.post.findUnique({ where: { id }, select: postSelect });
  const [post] = row ? await present([row], viewerId) : [];
  if (!post) throw new AppError(404, 'Post not found');
  return post;
}

export function countByAuthor(authorId) {
  return prisma.post.count({ where: { authorId } });
}

// One page of a user's posts for the profile grid: just a cover photo for each.
export async function listByAuthor(authorId, cursor) {
  const found = await prisma.post.findMany({
    where: { authorId, ...afterCursor(cursor) },
    orderBy: newestFirst,
    take: GRID_PAGE_SIZE + 1,
    select: {
      id: true,
      caption: true,
      createdAt: true,
      media: { select: { url: true }, orderBy: { position: 'asc' }, take: 1 },
      _count: { select: { media: true } },
    },
  });
  const { rows, nextCursor } = toPage(found, GRID_PAGE_SIZE);
  return {
    items: rows.map(({ id, caption, media: [cover], _count }) => ({
      id,
      caption,
      coverUrl: cover.url,
      mediaCount: _count.media,
    })),
    nextCursor,
  };
}

// One page of full posts by any of these authors, for the feed.
export async function listByAuthors(authorIds, { cursor, viewerId }) {
  const found = await prisma.post.findMany({
    where: { authorId: { in: authorIds }, ...afterCursor(cursor) },
    orderBy: newestFirst,
    take: FEED_PAGE_SIZE + 1,
    select: postSelect,
  });
  const { rows, nextCursor } = toPage(found, FEED_PAGE_SIZE);
  return { items: await present(rows, viewerId), nextCursor };
}

// Returns a Map of post id -> its first photo's URL.
export async function getCoverUrls(ids) {
  const rows = await prisma.post.findMany({
    where: { id: { in: ids } },
    select: { id: true, media: { select: { url: true }, orderBy: { position: 'asc' }, take: 1 } },
  });
  return new Map(rows.map(({ id, media: [cover] }) => [id, cover.url]));
}

// The database removes its likes, comments and notifications along with it.
export async function deletePost(id, userId) {
  const post = await prisma.post.findUnique({
    where: { id },
    select: { authorId: true, media: { select: { url: true } } },
  });
  if (!post) throw new AppError(404, 'Post not found');
  if (post.authorId !== userId) throw new AppError(403, 'You can only delete your own posts');
  await prisma.post.deleteMany({ where: { id } });
  await media.removeImages(post.media.map((image) => image.url));
}

export async function createPost({ authorId, caption, images }) {
  if (!images.length) throw new AppError(400, 'Add at least one photo');
  if (!(await users.findById(authorId))) throw new AppError(401, 'Not logged in'); // account deleted since token was issued

  const saved = await media.saveImages(images);
  let row;
  try {
    row = await prisma.post.create({
      data: {
        authorId,
        caption,
        media: { create: saved.map((image, position) => ({ ...image, position })) },
      },
      select: postSelect,
    });
  } catch (err) {
    await media.removeImages(saved.map((image) => image.url)); // don't leave orphaned files
    throw err;
  }
  const [post] = await present([row], authorId);
  return post;
}
