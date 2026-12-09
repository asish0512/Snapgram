import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { prisma } from '../src/lib/prisma.js';
import { UPLOADS_DIR } from '../src/modules/media/media.service.js';
import { allPages, call, image, newPost, newUser, uniqueName, useApi } from './helpers.js';

useApi();

const follow = (follower, user) => call(follower, 'PUT', `/api/users/${user.username}/follow`);
const unfollow = (follower, user) => call(follower, 'DELETE', `/api/users/${user.username}/follow`);
const profileOf = async (user, viewer) => (await call(viewer, 'GET', `/api/users/${user.username}`)).body.profile;

test('profiles show counts and how the viewer relates to them', async () => {
  const [user, fan] = [await newUser(), await newUser()];
  await newPost(user);
  await follow(fan, user);
  const seenByFan = await profileOf(user, fan);
  assert.deepEqual(seenByFan.counts, { posts: 1, followers: 1, following: 0 });
  assert.deepEqual([seenByFan.isMe, seenByFan.isFollowing], [false, true]);
  assert.equal((await profileOf(user, user)).isMe, true);
  assert.ok(!('email' in seenByFan));
  assert.equal((await call(null, 'GET', '/api/users/nobody_here')).status, 404);
});

test('editing a profile only changes allowed fields', async () => {
  const user = await newUser({ fullName: 'Before' });
  const edit = (body) => call(user, 'PATCH', '/api/users/me', body);
  const { body } = await edit({ bio: 'Hi', username: 'hacked', email: 'hacked@example.com' });
  assert.deepEqual([body.user.bio, body.user.fullName, body.user.username], ['Hi', 'Before', user.username]);
  assert.equal((await edit({ fullName: '' })).body.user.fullName, null);
  assert.equal((await edit({ bio: 'x'.repeat(151) })).status, 400);
  assert.equal((await call(null, 'PATCH', '/api/users/me', { bio: 'x' })).status, 401);
});

test('changing or removing the profile photo deletes the old file', async () => {
  const user = await newUser();
  const upload = async () => {
    const form = new FormData();
    form.append('avatar', new Blob([await image()]), 'me.jpg');
    return (await call(user, 'PUT', '/api/users/me/avatar', form)).body.user.avatarUrl;
  };
  const exists = (url) => existsSync(path.join(UPLOADS_DIR, path.basename(url)));
  const first = await upload();
  const second = await upload();
  assert.deepEqual([exists(first), exists(second)], [false, true]);
  assert.equal((await call(user, 'DELETE', '/api/users/me/avatar')).body.user.avatarUrl, null);
  assert.equal(exists(second), false);
});

test('following is repeatable, reversible, and not allowed on yourself', async () => {
  const [user, fan] = [await newUser(), await newUser()];
  await follow(fan, user);
  assert.deepEqual((await follow(fan, user)).body, { isFollowing: true, followers: 1 });
  assert.deepEqual((await unfollow(fan, user)).body, { isFollowing: false, followers: 0 });
  assert.equal((await follow(user, user)).status, 400);
  assert.equal((await follow(null, user)).status, 401);
});

test('follow lists page correctly with identical times and deletions along the way', async () => {
  const user = await newUser();
  const people = [];
  for (let i = 0; i < 25; i++) people.push(await newUser());
  const createdAt = new Date();
  await prisma.follow.createMany({ data: people.map((p) => ({ followerId: user.id, followingId: p.id, createdAt })) });

  const url = `/api/users/${user.username}/following`;
  const pages = await allPages(user, url);
  assert.equal(new Set(pages.flat().map((p) => p.id)).size, 25);

  const first = (await call(user, 'GET', url)).body;
  await unfollow(user, first.items.at(-1)); // the row the cursor points at
  assert.equal((await call(user, 'GET', `${url}?cursor=${first.nextCursor}`)).body.items.length, 5);
});

test('the feed has your posts and those of people you follow, newest first', async () => {
  const [me, friend, stranger] = [await newUser(), await newUser(), await newUser()];
  await follow(me, friend);
  const posts = [await newPost(friend, '1'), await newPost(me, '2'), await newPost(friend, '3')];
  await newPost(stranger);
  const feed = async () => (await allPages(me, '/api/feed')).flat().map((post) => post.id);
  assert.deepEqual(await feed(), posts.map((post) => post.id).reverse());
  await unfollow(me, friend);
  assert.deepEqual(await feed(), [posts[1].id]);
  assert.equal((await call(null, 'GET', '/api/feed')).status, 401);
});

test('search matches usernames and names, best matches first', async () => {
  const viewer = await newUser();
  const key = uniqueName('q').replace('_', '');
  const inName = await newUser({ fullName: `Dr ${key.toUpperCase()}` });
  const inMiddle = await newUser({ username: `a.${key}` });
  const exact = await newUser({ username: key });
  const search = async (q) =>
    (await call(viewer, 'GET', `/api/search/users?q=${encodeURIComponent(q)}`)).body.users.map((u) => u.username);

  const results = await search(`@${key}`);
  assert.equal(results[0], exact.username);
  assert.deepEqual(new Set(results.slice(1)), new Set([inName.username, inMiddle.username]));
  assert.deepEqual(await search(`${key.slice(0, -1)}_`), [], '"_" must not act as a wildcard');
  assert.deepEqual(await search('%'), []);
  assert.deepEqual(await search(' '), []);
});
