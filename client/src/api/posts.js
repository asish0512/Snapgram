import { api } from './client.js';

export const postsApi = {
  create: ({ files, caption }) => {
    const form = new FormData();
    form.append('caption', caption);
    files.forEach((file) => form.append('images', file));
    return api.post('/posts', form).then((r) => r.data.post);
  },
};
