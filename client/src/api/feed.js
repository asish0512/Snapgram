import { api } from './client.js';

export const feedApi = {
  // Resolves to { items, nextCursor }
  page: (cursor) => api.get('/feed', { params: { cursor } }).then((r) => r.data),
};
