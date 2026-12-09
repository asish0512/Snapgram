import * as follows from '../users/follows.service.js';
import * as users from '../users/users.service.js';

const MAX_RESULTS = 20;

export async function searchUsers(query, viewerId) {
  if (!query) return [];
  return follows.addViewerState(await users.search(query, MAX_RESULTS), viewerId);
}
