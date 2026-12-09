import { z } from 'zod';
import * as searchService from './search.service.js';

const searchSchema = z.object({
  // People often type "@name", but the @ isn't part of the username.
  q: z.string().trim().max(60).transform((q) => q.replace(/^@/, '')),
});

export async function searchUsers(req, res) {
  const { q } = searchSchema.parse(req.query);
  res.json({ users: await searchService.searchUsers(q, req.userId) });
}
