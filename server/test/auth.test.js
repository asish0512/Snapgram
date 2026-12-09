import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { redis } from '../src/lib/redis.js';
import { call, newUser, uniqueName, useApi } from './helpers.js';

useApi();
beforeEach(() => redis.flushdb()); // each test gets a fresh rate limit

const signUp = (details) => {
  const username = uniqueName();
  return call(null, 'POST', '/api/auth/register', {
    username, email: `${username}@example.com`, password: 'correct-horse', ...details,
  });
};

test('signing up starts a session and never returns private fields', async () => {
  const res = await signUp({ fullName: '' });
  assert.equal(res.status, 201);
  assert.equal(res.body.user.fullName, null);
  assert.ok(!('passwordHash' in res.body.user) && !('email' in res.body.user));

  const setCookie = res.headers.get('set-cookie');
  assert.match(setCookie, /HttpOnly/);
  assert.match(setCookie, /SameSite=Lax/);
  const me = await call({ cookie: setCookie.split(';')[0] }, 'GET', '/api/auth/me');
  assert.equal(me.body.user.username, res.body.user.username);
});

test('sign-up rejects taken, reserved and invalid details', async () => {
  const { username } = await newUser();
  assert.deepEqual((await signUp({ username: username.toUpperCase() })).body.details.username, ['Username is taken']);
  assert.equal((await signUp({ username: 'notifications' })).status, 400);
  assert.equal((await signUp({ username: 'has space' })).status, 400);
  assert.equal((await signUp({ password: 'short' })).status, 400);
  assert.equal((await signUp({ email: 'nope' })).status, 400);
});

test('logging in works with username or email, and not with a wrong password', async () => {
  const { username } = (await signUp()).body.user;
  const logIn = (identifier, password) => call(null, 'POST', '/api/auth/login', { identifier, password });
  assert.equal((await logIn(username, 'correct-horse')).status, 200);
  assert.equal((await logIn(`${username}@example.com`, 'correct-horse')).status, 200);
  const wrong = await logIn(username, 'wrong');
  const unknown = await logIn('nobody-here', 'wrong');
  assert.equal(wrong.status, 401);
  assert.deepEqual(unknown.body, wrong.body); // must not reveal which usernames exist
});

test('a missing or forged session is rejected', async () => {
  assert.equal((await call(null, 'GET', '/api/auth/me')).status, 401);
  assert.equal((await call({ cookie: 'token=forged' }, 'GET', '/api/auth/me')).status, 401);
});

test('repeated login attempts are blocked', async () => {
  const attempt = () => call(null, 'POST', '/api/auth/login', { identifier: 'someone', password: 'guess' });
  for (let i = 0; i < 10; i++) assert.equal((await attempt()).status, 401);
  const blocked = await attempt();
  assert.equal(blocked.status, 429);
  assert.ok(Number(blocked.headers.get('retry-after')) > 0);
});
