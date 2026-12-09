import * as posts from '../posts/posts.service.js';
import * as follows from '../users/follows.service.js';

// Posts from the people you follow, plus your own.
export async function getFeed(userId, cursor) {
  const followingIds = await follows.getFollowingIds(userId);
  return posts.listByAuthors([userId, ...followingIds], { cursor, viewerId: userId });
}
