import { prisma } from '../../lib/prisma.js';
import { AppError } from '../../utils/AppError.js';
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

const PAGE_SIZE = 12;

export function countByAuthor(authorId) {
  return prisma.post.count({ where: { authorId } });
}

// One page of a user's posts for the profile grid, newest first.
// Pass the previous page's nextCursor to get the next one; it is null on the last page.
export async function listByAuthor(authorId, cursor) {
  const rows = await prisma.post.findMany({
    where: { authorId },
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    take: PAGE_SIZE + 1, // one extra tells us whether there is another page
    ...(cursor && { cursor: { id: cursor }, skip: 1 }),
    select: {
      id: true,
      caption: true,
      media: { select: { url: true }, orderBy: { position: 'asc' }, take: 1 },
      _count: { select: { media: true } },
    },
  });
  const page = rows.slice(0, PAGE_SIZE);
  return {
    items: page.map(({ id, caption, media: [cover], _count }) => ({
      id,
      caption,
      coverUrl: cover.url,
      mediaCount: _count.media,
    })),
    nextCursor: rows.length > PAGE_SIZE ? page.at(-1).id : null,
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
