import assert from 'node:assert/strict';
import { test } from 'node:test';
import { publish, subscribe } from '../src/lib/events.js';
import { call, newPost, newUser, useApi } from './helpers.js';

useApi();

const unread = async (user) => (await call(user, 'GET', '/api/notifications/unread-count')).body.unread;
const list = async (user) => (await call(user, 'GET', '/api/notifications')).body.items;

test('follows, likes and comments notify once each, and never yourself', async () => {
  const [owner, fan] = [await newUser(), await newUser()];
  const { id } = await newPost(owner);
  for (let i = 0; i < 2; i++) {
    await call(fan, 'PUT', `/api/users/${owner.username}/follow`);
    await call(fan, 'PUT', `/api/posts/${id}/like`);
  }
  await call(fan, 'POST', `/api/posts/${id}/comments`, { text: 'Wow' });
  await call(owner, 'PUT', `/api/posts/${id}/like`);
  await call(owner, 'POST', `/api/posts/${id}/comments`, { text: 'Thanks' });

  const items = await list(owner);
  assert.deepEqual(items.map((n) => n.type), ['COMMENT', 'LIKE', 'FOLLOW']);
  assert.equal(items[0].commentText, 'Wow');
  assert.equal(items[0].actor.username, fan.username);
  assert.equal(await unread(fan), 0);
});

test('undoing the action or deleting the post removes the notification', async () => {
  const [owner, fan] = [await newUser(), await newUser()];
  const { id } = await newPost(owner);
  await call(fan, 'PUT', `/api/posts/${id}/like`);
  await call(fan, 'PUT', `/api/users/${owner.username}/follow`);
  await call(fan, 'DELETE', `/api/users/${owner.username}/follow`);
  assert.deepEqual((await list(owner)).map((n) => n.type), ['LIKE']);
  await call(owner, 'DELETE', `/api/posts/${id}`);
  assert.deepEqual(await list(owner), []);
});

test('marking as read leaves newer notifications unread', async () => {
  const [owner, a, b] = [await newUser(), await newUser(), await newUser()];
  await call(a, 'PUT', `/api/users/${owner.username}/follow`);
  const [seen] = await list(owner);
  await new Promise((resolve) => { setTimeout(resolve, 5); }); // times are stored to the millisecond
  await call(b, 'PUT', `/api/users/${owner.username}/follow`);
  const { body } = await call(owner, 'POST', '/api/notifications/read', { upTo: seen.createdAt });
  assert.equal(body.unread, 1);
  assert.deepEqual((await list(owner)).map((n) => n.isRead), [false, true]);
});

test('a failing event handler does not break the action that triggered it', async (t) => {
  t.mock.method(console, 'error', () => {});
  let secondRan = false;
  subscribe('test.event', () => { throw new Error('broken handler'); });
  subscribe('test.event', () => { secondRan = true; });
  await publish('test.event', {});
  assert.ok(secondRan);
});
