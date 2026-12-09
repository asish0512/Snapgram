import { pageQuerySchema } from '../../utils/pagination.js';
import * as feedService from './feed.service.js';

export async function getFeed(req, res) {
  const { cursor } = pageQuerySchema.parse(req.query);
  res.json(await feedService.getFeed(req.userId, cursor));
}
