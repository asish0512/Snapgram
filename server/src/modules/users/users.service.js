import { prisma } from '../../lib/prisma.js';
import { AppError } from '../../utils/AppError.js';
import * as media from '../media/media.service.js';

// Fields that are safe to send to any client. Never include passwordHash.
export const publicUserSelect = {
  id: true,
  username: true,
  fullName: true,
  bio: true,
  avatarUrl: true,
  createdAt: true,
};

// The shorter version, for showing people in lists and next to their posts.
export const listedUserSelect = { id: true, username: true, fullName: true, avatarUrl: true };

// Returns a Map of id -> user. Ids that no longer exist are left out.
export async function getMapByIds(ids) {
  const users = await prisma.user.findMany({ where: { id: { in: [...new Set(ids)] } }, select: listedUserSelect });
  return new Map(users.map((user) => [user.id, user]));
}

// Matches part of a username or name. Usernames starting with the query come first.
export async function search(query, limit) {
  const pattern = query.replace(/[\\%_]/g, '\\$&'); // these are wildcards in SQL, but "_" is common in usernames
  const startsWith = await prisma.user.findMany({
    where: { username: { startsWith: pattern, mode: 'insensitive' } },
    orderBy: { username: 'asc' },
    take: limit,
    select: listedUserSelect,
  });
  if (startsWith.length === limit) return startsWith;

  const contains = await prisma.user.findMany({
    where: {
      id: { notIn: startsWith.map((user) => user.id) },
      OR: [
        { username: { contains: pattern, mode: 'insensitive' } },
        { fullName: { contains: pattern, mode: 'insensitive' } },
      ],
    },
    orderBy: { username: 'asc' },
    take: limit - startsWith.length,
    select: listedUserSelect,
  });
  return [...startsWith, ...contains];
}

export function findById(id) {
  return prisma.user.findUnique({ where: { id }, select: publicUserSelect });
}

export async function getByUsername(username) {
  const user = await prisma.user.findUnique({
    where: { username: username.toLowerCase() },
    select: publicUserSelect,
  });
  if (!user) throw new AppError(404, 'User not found');
  return user;
}

export async function updateUser(id, data) {
  try {
    return await prisma.user.update({ where: { id }, data, select: publicUserSelect });
  } catch (err) {
    if (err.code === 'P2025') throw new AppError(401, 'Not logged in'); // account no longer exists
    throw err;
  }
}

// Replaces the profile photo, or removes it when buffer is null.
export async function setAvatar(id, buffer) {
  const previous = await findById(id);
  if (!previous) throw new AppError(401, 'Not logged in');

  const avatarUrl = buffer ? await media.saveAvatar(buffer) : null;
  let user;
  try {
    user = await updateUser(id, { avatarUrl });
  } catch (err) {
    if (avatarUrl) await media.removeImages([avatarUrl]); // don't leave an orphaned file
    throw err;
  }
  if (previous.avatarUrl) await media.removeImages([previous.avatarUrl]);
  return user;
}

// Used by auth to log in with either an email or a username. Includes the hash.
export function findByLogin(identifier) {
  const value = identifier.toLowerCase();
  return prisma.user.findFirst({
    where: { OR: [{ email: value }, { username: value }] },
  });
}

export async function findConflicts({ email, username }) {
  const existing = await prisma.user.findMany({
    where: { OR: [{ email }, { username }] },
    select: { email: true, username: true },
  });
  const conflicts = {};
  if (existing.some((u) => u.email === email)) conflicts.email = ['Email is already registered'];
  if (existing.some((u) => u.username === username)) conflicts.username = ['Username is taken'];
  return conflicts;
}

export function createUser({ email, username, fullName, passwordHash }) {
  return prisma.user.create({
    data: { email, username, fullName, passwordHash },
    select: publicUserSelect,
  });
}
