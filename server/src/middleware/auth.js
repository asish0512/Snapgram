import { verifyToken, AUTH_COOKIE } from '../modules/auth/auth.service.js';
import { AppError } from '../utils/AppError.js';

// Rejects the request with 401 unless it carries a valid session cookie.
export function requireAuth(req, _res, next) {
  const userId = verifyToken(req.cookies?.[AUTH_COOKIE]);
  if (!userId) return next(new AppError(401, 'Not logged in'));
  req.userId = userId;
  next();
}

// Sets req.userId when logged in but lets anonymous requests through
// (e.g. viewing a profile, where "is it you / do you follow them" needs the viewer).
export function optionalAuth(req, _res, next) {
  req.userId = verifyToken(req.cookies?.[AUTH_COOKIE]) ?? undefined;
  next();
}
