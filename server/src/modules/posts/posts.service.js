import { prisma } from '../../lib/prisma.js';
import { AppError } from '../../utils/AppError.js';
import { afterCursor, toPage } from '../../utils/pagination.js';
import * as media from '../media/media.service.js';
import * as users from '../users/users.service.js';

const postSelect = {
  id: true,
  caption: true,
  createdAt: true,
  media: {
    select: { id: true, url: true, width: true, height: true },
    orderBy: { position: 'asc' },
  },
};

const GRID_PAGE_SIZE = 12;
const FEED_PAGE_SIZE = 10;
const newestFirst = [{ createdAt: 'desc' }, { id: 'desc' }];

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
export async function listByAuthors(authorIds, cursor) {
  const found = await prisma.post.findMany({
    where: { authorId: { in: authorIds }, ...afterCursor(cursor) },
    orderBy: newestFirst,
    take: FEED_PAGE_SIZE + 1,
    select: { ...postSelect, authorId: true },
  });
  const { rows, nextCursor } = toPage(found, FEED_PAGE_SIZE);
  const authors = await users.findManyByIds([...new Set(rows.map((row) => row.authorId))]);
  const authorsById = new Map(authors.map((author) => [author.id, author]));
  return {
    items: rows
      .filter((row) => authorsById.has(row.authorId)) // the author may have just been deleted
      .map(({ authorId, ...post }) => ({ ...post, author: authorsById.get(authorId) })),
    nextCursor,
  };
}

export async function createPost({ authorId, caption, images }) {
  if (!images.length) throw new AppError(400, 'Add at least one photo');
  const author = await users.findById(authorId);
  if (!author) throw new AppError(401, 'Not logged in'); // account deleted since token was issued

  const saved = await media.saveImages(images);
  try {
    const post = await prisma.post.create({
      data: {
        authorId,
        caption,
        media: { create: saved.map((image, position) => ({ ...image, position })) },
      },
      select: postSelect,
    });
    return { ...post, author };
  } catch (err) {
    await media.removeImages(saved.map((image) => image.url)); // don't leave orphaned files
    throw err;
  }
}
