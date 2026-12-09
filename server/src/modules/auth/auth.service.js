import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../../config/env.js';
import { AppError } from '../../utils/AppError.js';
import * as users from '../users/users.service.js';

export const AUTH_COOKIE = 'token';
const SALT_ROUNDS = 12;
export const TOKEN_TTL_SECONDS = 7 * 24 * 60 * 60; // 7 days

// Compared against when the user doesn't exist, so a failed login takes the same
// time either way and doesn't reveal which usernames are registered.
const DUMMY_HASH = bcrypt.hashSync('dummy-password', SALT_ROUNDS);

export function signToken(userId) {
  return jwt.sign({ sub: userId }, env.JWT_SECRET, { expiresIn: TOKEN_TTL_SECONDS });
}

export function verifyToken(token) {
  try {
    return jwt.verify(token, env.JWT_SECRET).sub;
  } catch {
    return null;
  }
}

export async function register({ email, username, fullName, password }) {
  const conflicts = await users.findConflicts({ email, username });
  if (Object.keys(conflicts).length) throw new AppError(409, 'Account already exists', conflicts);

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  try {
    return await users.createUser({ email, username, fullName, passwordHash });
  } catch (err) {
    // Two sign-ups with the same username at the same moment: the DB unique index wins.
    if (err.code === 'P2002') throw new AppError(409, 'Account already exists');
    throw err;
  }
}

export async function login({ identifier, password }) {
  const user = await users.findByLogin(identifier);
  const ok = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !ok) throw new AppError(401, 'Incorrect username/email or password');
  return users.findById(user.id);
}
