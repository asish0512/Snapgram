import { api } from './client.js';

export const postsApi = {
  get: (id) => api.get(`/posts/${id}`).then((r) => r.data.post),
  remove: (id) => api.delete(`/posts/${id}`),
  // Both resolve to { isLiked, likeCount }
  like: (id) => api.put(`/posts/${id}/like`).then((r) => r.data),
  unlike: (id) => api.delete(`/posts/${id}/like`).then((r) => r.data),
  // Resolves to { items, nextCursor }
  comments: (id, cursor) => api.get(`/posts/${id}/comments`, { params: { cursor } }).then((r) => r.data),
  addComment: (id, text) => api.post(`/posts/${id}/comments`, { text }).then((r) => r.data.comment),
  deleteComment: (id, commentId) => api.delete(`/posts/${id}/comments/${commentId}`),
  create: ({ files, caption }) => {
    const form = new FormData();
    form.append('caption', caption);
    files.forEach((file) => form.append('images', file));
    return api.post('/posts', form).then((r) => r.data.post);
  },
};
