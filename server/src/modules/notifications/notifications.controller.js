import { z } from 'zod';
import { pageQuerySchema } from '../../utils/pagination.js';
import * as notifications from './notifications.service.js';

const markReadSchema = z.object({ upTo: z.iso.datetime().transform((date) => new Date(date)) });

export async function list(req, res) {
  const { cursor } = pageQuerySchema.parse(req.query);
  res.json(await notifications.list(req.userId, cursor));
}

export async function unreadCount(req, res) {
  res.json({ unread: await notifications.countUnread(req.userId) });
}

export async function markRead(req, res) {
  const { upTo } = markReadSchema.parse(req.body ?? {});
  await notifications.markRead(req.userId, upTo);
  res.json({ unread: await notifications.countUnread(req.userId) });
}
