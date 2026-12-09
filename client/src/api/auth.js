import { api } from './client.js';

export const authApi = {
  me: () => api.get('/auth/me').then((r) => r.data.user),
  login: (identifier, password) => api.post('/auth/login', { identifier, password }).then((r) => r.data.user),
  register: (data) => api.post('/auth/register', data).then((r) => r.data.user),
  logout: () => api.post('/auth/logout'),
};
