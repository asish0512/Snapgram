import { api } from './client.js';

export const notificationsApi = {
  // Resolves to { items, nextCursor }
  page: (cursor) => api.get('/notifications', { params: { cursor } }).then((r) => r.data),
  // Both resolve to the number still unread
  unreadCount: () => api.get('/notifications/unread-count').then((r) => r.data.unread),
  markRead: (upTo) => api.post('/notifications/read', { upTo }).then((r) => r.data.unread),
};
