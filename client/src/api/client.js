import axios from 'axios';

// Shared axios instance. The session lives in an httpOnly cookie that the
// browser sends automatically, so there's no token to attach here.
export const api = axios.create({ baseURL: '/api' });

// Turn any API error into { message, fields } that forms can display.
export function getApiError(err) {
  const data = err.response?.data;
  if (!err.response) return { message: 'Cannot reach the server. Check your connection.', fields: {} };
  return { message: data?.error ?? 'Something went wrong', fields: data?.details ?? {} };
}
