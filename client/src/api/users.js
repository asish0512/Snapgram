import { api } from './client.js';

export const usersApi = {
  profile: (username) => api.get(`/users/${encodeURIComponent(username)}`).then((r) => r.data.profile),
  // Resolves to { items, nextCursor }
  posts: (username, cursor) =>
    api.get(`/users/${encodeURIComponent(username)}/posts`, { params: { cursor } }).then((r) => r.data),
  followers: (username, cursor) =>
    api.get(`/users/${encodeURIComponent(username)}/followers`, { params: { cursor } }).then((r) => r.data),
  following: (username, cursor) =>
    api.get(`/users/${encodeURIComponent(username)}/following`, { params: { cursor } }).then((r) => r.data),
  // Both resolve to { isFollowing, followers }
  follow: (username) => api.put(`/users/${encodeURIComponent(username)}/follow`).then((r) => r.data),
  unfollow: (username) => api.delete(`/users/${encodeURIComponent(username)}/follow`).then((r) => r.data),
  updateMe: (data) => api.patch('/users/me', data).then((r) => r.data.user),
  setAvatar: (file) => {
    const form = new FormData();
    form.append('avatar', file);
    return api.put('/users/me/avatar', form).then((r) => r.data.user);
  },
  removeAvatar: () => api.delete('/users/me/avatar').then((r) => r.data.user),
};
