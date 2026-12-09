import { api } from './client.js';

export const searchApi = {
  users: (q) => api.get('/search/users', { params: { q } }).then((r) => r.data.users),
};
