import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import sharp from 'sharp';
import { UPLOADS_DIR } from '../src/modules/media/media.service.js';
import { allPages, call, image, newPost, newUser, postForm, useApi } from './helpers.js';

useApi();

const fileFor = (url) => path.join(UPLOADS_DIR, path.basename(url));
const createPost = async (user, details) => call(user, 'POST', '/api/posts', await postForm(details));

test('creating a post stores resized WebP photos, in order', async () => {
  const user = await newUser();
  const images = [await image({ width: 3000, height: 1500 }), await image({ format: 'png' }), await image({ format: 'webp' })];
  const { status, body: { post } } = await createPost(user, { caption: '  Hello\nthere ', images });

  assert.equal(status, 201);
  assert.equal(post.caption, 'Hello\nthere');
  assert.equal(post.author.username, user.username);
  assert.deepEqual(post.media.map((m) => [m.width, m.height]), [[1440, 720], [40, 30], [40, 30]]);

  const stored = await call(null, 'GET', post.media[0].url);
  assert.equal(stored.headers.get('content-type'), 'image/webp');
});

test('photo metadata such as location is removed, and rotation applied', async () => {
  const photo = await sharp(await image()).withExif({ IFD0: { Make: 'Secret camera' } }).withMetadata({ orientation: 6 }).toBuffer();
  assert.ok((await sharp(photo).metadata()).exif, 'the test photo should have metadata');
  const { body: { post } } = await createPost(await newUser(), { images: [photo] });
  const stored = await sharp(fileFor(post.media[0].url)).metadata();
  assert.equal(stored.exif, undefined);
  assert.deepEqual([stored.width, stored.height], [30, 40]);
});

test('bad uploads are rejected', async () => {
  const user = await newUser();
  const photo = await image();
  assert.equal((await createPost(null, {})).status, 401);
  assert.equal((await createPost(user, { images: [] })).body.error, 'Add at least one photo');
  assert.equal((await createPost(user, { images: [Buffer.from('not a photo')] })).status, 400);
  assert.equal((await createPost(user, { images: [await image({ format: 'gif' })] })).status, 400);
  assert.equal((await createPost(user, { images: Array(11).fill(photo) })).body.error, 'You can add up to 10 photos');
  assert.equal((await createPost(user, { images: [Buffer.alloc(10 * 1024 * 1024 + 1)] })).body.error, 'Each photo must be 10 MB or smaller');
});

test('line breaks count once towards the caption limit', async () => {
  const user = await newUser();
  const caption = 'a\n'.repeat(1099) + 'ab'; // exactly 2,200
  assert.equal((await createPost(user, { caption })).body.post?.caption, caption);
  assert.equal((await createPost(user, { caption: `${caption}c` })).status, 400);
});

test('only the author can delete a post, which also removes its files', async () => {
  const [author, other] = [await newUser(), await newUser()];
  const post = await newPost(author);
  const file = fileFor(post.media[0].url);
  assert.equal((await call(other, 'DELETE', `/api/posts/${post.id}`)).status, 403);
  assert.ok(existsSync(file));
  assert.equal((await call(author, 'DELETE', `/api/posts/${post.id}`)).status, 204);
  assert.ok(!existsSync(file));
  assert.equal((await call(author, 'GET', `/api/posts/${post.id}`)).status, 404);
});

test('liking is per person and repeatable without double counting', async () => {
  const [author, fan] = [await newUser(), await newUser()];
  const { id } = await newPost(author);
  const like = (user, method = 'PUT') => call(user, method, `/api/posts/${id}/like`);
  await like(fan);
  assert.deepEqual((await like(fan)).body, { isLiked: true, likeCount: 1 });
  assert.equal((await call(author, 'GET', `/api/posts/${id}`)).body.post.isLiked, false);
  assert.deepEqual((await like(fan, 'DELETE')).body, { isLiked: false, likeCount: 0 });
  assert.equal((await like(null)).status, 401);
  assert.equal((await call(fan, 'PUT', '/api/posts/missing/like')).status, 404);
});

test('comments can be deleted by their writer or the post author only', async () => {
  const [author, writer, other] = [await newUser(), await newUser(), await newUser()];
  const { id } = await newPost(author);
  const comment = async () => (await call(writer, 'POST', `/api/posts/${id}/comments`, { text: ' Nice! ' })).body.comment;
  const remove = async (user, c) => (await call(user, 'DELETE', `/api/posts/${id}/comments/${c.id}`)).status;

  const [first, second] = [await comment(), await comment()];
  assert.equal(first.text, 'Nice!');
  assert.equal(await remove(other, first), 403);
  assert.equal(await remove(writer, first), 204);
  assert.equal(await remove(author, second), 204);
  assert.equal((await call(null, 'GET', `/api/posts/${id}`)).body.post.commentCount, 0);
});

test('blank and overlong comments are rejected', async () => {
  const user = await newUser();
  const { id } = await newPost(user);
  for (const text of ['   ', 'x'.repeat(1001)]) {
    assert.equal((await call(user, 'POST', `/api/posts/${id}/comments`, { text })).status, 400);
  }
});

test('comments are paged newest first', async () => {
  const user = await newUser();
  const { id } = await newPost(user);
  for (let i = 1; i <= 25; i++) await call(user, 'POST', `/api/posts/${id}/comments`, { text: `c${i}` });
  const pages = await allPages(null, `/api/posts/${id}/comments`);
  assert.deepEqual(pages.map((page) => page.length), [20, 5]);
  assert.equal(new Set(pages.flat().map((c) => c.id)).size, 25);
  assert.equal(pages[0][0].text, 'c25');
});
