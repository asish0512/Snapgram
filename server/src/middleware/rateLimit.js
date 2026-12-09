import { redis } from '../lib/redis.js';
import { AppError } from '../utils/AppError.js';

// Fixed-window rate limiter backed by Redis, so the count is shared by every
// server instance and survives restarts.
export function rateLimit({ name, limit, windowSeconds }) {
  return async (req, res, next) => {
    const key = `ratelimit:${name}:${req.ip}`;
    let count;
    try {
      count = await redis.incr(key);
      if (count === 1) await redis.expire(key, windowSeconds);
    } catch {
      return next(); // if Redis is down, don't lock everyone out
    }
    res.setHeader('RateLimit-Limit', limit);
    res.setHeader('RateLimit-Remaining', Math.max(0, limit - count));
    if (count > limit) {
      const ttl = await redis.ttl(key).catch(() => windowSeconds);
      res.setHeader('Retry-After', ttl);
      return next(new AppError(429, 'Too many attempts. Please try again later.'));
    }
    next();
  };
}
