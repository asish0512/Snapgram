import { env } from '../../config/env.js';
import { registerSchema, loginSchema } from './auth.schemas.js';
import * as authService from './auth.service.js';
import * as users from '../users/users.service.js';
import { AppError } from '../../utils/AppError.js';

// httpOnly: page JavaScript can't read the token, so an XSS bug can't steal it.
// sameSite=lax: the browser won't send it on cross-site form posts (CSRF protection).
const cookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: env.NODE_ENV === 'production',
  path: '/',
};

function startSession(res, user) {
  res.cookie(authService.AUTH_COOKIE, authService.signToken(user.id), {
    ...cookieOptions,
    maxAge: authService.TOKEN_TTL_SECONDS * 1000,
  });
}

export async function register(req, res) {
  const input = registerSchema.parse(req.body ?? {});
  const user = await authService.register(input);
  startSession(res, user);
  res.status(201).json({ user });
}

export async function login(req, res) {
  const input = loginSchema.parse(req.body ?? {});
  const user = await authService.login(input);
  startSession(res, user);
  res.json({ user });
}

export function logout(_req, res) {
  res.clearCookie(authService.AUTH_COOKIE, cookieOptions);
  res.status(204).end();
}

export async function me(req, res) {
  const user = await users.findById(req.userId);
  if (!user) throw new AppError(401, 'Not logged in'); // account deleted since token was issued
  res.json({ user });
}
