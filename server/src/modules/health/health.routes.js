import { Router } from 'express';
import { prisma } from '../../lib/prisma.js';
import { redis } from '../../lib/redis.js';

const router = Router();

// GET /api/health — reports whether the API, database and Redis are reachable.
router.get('/', async (_req, res) => {
  const check = async (fn) => {
    try { await fn(); return 'ok'; } catch { return 'down'; }
  };
  const [database, cache] = await Promise.all([
    check(() => prisma.$queryRaw`SELECT 1`),
    check(() => redis.ping()),
  ]);
  const healthy = database === 'ok' && cache === 'ok';
  res.status(healthy ? 200 : 503).json({ status: healthy ? 'ok' : 'degraded', database, redis: cache });
});

export default router;
