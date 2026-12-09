import { subscribe } from '../../lib/events.js';
import { notify, withdraw } from './notifications.service.js';

const followKey = ({ followerId, followingId }) => `follow:${followerId}:${followingId}`;
const likeKey = ({ userId, postId }) => `like:${userId}:${postId}`;

// Called once at startup. Deleting a post or comment removes its notifications in the database.
export function registerNotificationSubscribers() {
  subscribe('user.followed', (event) =>
    notify({ key: followKey(event), type: 'FOLLOW', recipientId: event.followingId, actorId: event.followerId }));
  subscribe('user.unfollowed', (event) => withdraw(followKey(event)));

  subscribe('post.liked', (event) =>
    notify({
      key: likeKey(event), type: 'LIKE', recipientId: event.postAuthorId, actorId: event.userId, postId: event.postId,
    }));
  subscribe('post.unliked', (event) => withdraw(likeKey(event)));

  subscribe('post.commented', ({ commentId, postId, postAuthorId, authorId }) =>
    notify({
      key: `comment:${commentId}`, type: 'COMMENT', recipientId: postAuthorId, actorId: authorId, postId, commentId,
    }));
}
