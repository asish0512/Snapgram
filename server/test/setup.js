// Runs once before the tests: creates the test database if needed and empties it.
import { execFileSync } from 'node:child_process';
import { rm } from 'node:fs/promises';
import path from 'node:path';

// This deletes everything, so refuse to run against anything but test storage.
const database = new URL(process.env.DATABASE_URL).pathname.slice(1);
const redisDb = new URL(process.env.REDIS_URL).pathname.slice(1);
const uploads = path.basename(process.env.UPLOADS_DIR ?? '');
if (database !== 'snapgram_test' || redisDb !== '1' || uploads !== 'test-uploads') {
  console.error(`Refusing to reset: expected test storage, got "${database}", Redis "${redisDb}", "${uploads}".`);
  process.exit(1);
}

execFileSync('npx', ['prisma', 'migrate', 'deploy'], { stdio: ['ignore', 'ignore', 'inherit'] });

const { prisma } = await import('../src/lib/prisma.js');
const { redis } = await import('../src/lib/redis.js');
const { UPLOADS_DIR } = await import('../src/modules/media/media.service.js');

await prisma.user.deleteMany(); // everything else belongs to a user and goes with them
await redis.flushdb(); // rate limit counters
await rm(UPLOADS_DIR, { recursive: true, force: true });
await Promise.all([prisma.$disconnect(), redis.quit()]);
