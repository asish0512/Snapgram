import { randomBytes } from 'node:crypto';
import { after, before } from 'node:test';
import sharp from 'sharp';
import { app } from '../src/app.js';
import { prisma } from '../src/lib/prisma.js';
import { redis } from '../src/lib/redis.js';
import { AUTH_COOKIE, signToken } from '../src/modules/auth/auth.service.js';
import { createUser } from '../src/modules/users/users.service.js';

let baseUrl;

// Call once at the top of each test file: runs the API on a free port.
export function useApi() {
  let server;
  before(async () => {
    await new Promise((resolve) => { server = app.listen(0, resolve); });
    baseUrl = `http://localhost:${server.address().port}`;
  });
  after(async () => {
    server.closeAllConnections();
    server.close();
    await Promise.all([prisma.$disconnect(), redis.quit()]);
  });
}

// Sends a request, as user if given. body can be FormData or a plain object.
// Resolves to { status, body, headers }.
export async function call(user, method, path, body) {
  const isForm = body instanceof FormData;
  const response = await fetch(baseUrl + path, {
    method,
    headers: {
      ...(user && { cookie: user.cookie }),
      ...(body && !isForm && { 'content-type': 'application/json' }),
    },
    body: isForm ? body : body && JSON.stringify(body),
  });
  const text = await response.text();
  const isJson = response.headers.get('content-type')?.includes('application/json');
  return { status: response.status, body: isJson ? JSON.parse(text) : text, headers: response.headers };
}

export const uniqueName = (prefix = 'user') => `${prefix}_${randomBytes(5).toString('hex')}`;

// Creates a logged-in user directly, skipping the rate-limited sign-up endpoint.
export async function newUser(details = {}) {
  const username = details.username ?? uniqueName();
  const user = await createUser({ email: `${username}@example.com`, passwordHash: 'unused', ...details, username });
  return { ...user, cookie: `${AUTH_COOKIE}=${signToken(user.id)}` };
}

export const image = ({ width = 40, height = 30, format = 'jpeg' } = {}) =>
  sharp({ create: { width, height, channels: 3, background: 'teal' } }).toFormat(format).toBuffer();

export async function postForm({ caption, images }) {
  const form = new FormData();
  if (caption !== undefined) form.append('caption', caption);
  for (const buffer of images ?? [await image()]) form.append('images', new Blob([buffer]), 'photo.jpg');
  return form;
}

export async function newPost(user, caption = 'A post') {
  const { body } = await call(user, 'POST', '/api/posts', await postForm({ caption }));
  return body.post;
}

// Follows nextCursor to the end and returns the items of each page.
export async function allPages(user, path) {
  const pages = [];
  let cursor = null;
  do {
    const { body } = await call(user, 'GET', cursor ? `${path}?cursor=${cursor}` : path);
    pages.push(body.items);
    cursor = body.nextCursor;
  } while (cursor);
  return pages;
}
