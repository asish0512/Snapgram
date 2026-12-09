import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { Heart } from 'lucide-react';
import { notificationsApi } from '../api/notifications.js';
import { useUnread } from '../context/UnreadContext.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { usePagedList } from '../hooks/usePagedList.js';
import { timeAgo } from '../utils/timeAgo.js';
import Avatar from '../components/Avatar.jsx';
import EmptyState from '../components/EmptyState.jsx';
import FollowButton from '../components/FollowButton.jsx';
import LoadMore from '../components/LoadMore.jsx';

export default function NotificationsPage() {
  useDocumentTitle('Notifications');
  const { setUnread } = useUnread();
  const { items, status, loadMore } = usePagedList(notificationsApi.page);

  // Seeing the list marks everything as read. New ones stay highlighted until the next visit.
  const newest = items[0]?.createdAt;
  useEffect(() => {
    if (newest) notificationsApi.markRead(newest).then(setUnread).catch(() => {});
  }, [newest, setUnread]);

  return (
    <div className="mx-auto max-w-xl px-4 py-8">
      <h1 className="mb-4 text-xl font-semibold">Notifications</h1>
      {status === 'done' && items.length === 0 && (
        <EmptyState icon={Heart} title="Nothing here yet">
          When someone follows you, or likes or comments on your posts, you&apos;ll see it here.
        </EmptyState>
      )}
      <ul>{items.map((item) => <Notification key={item.id} notification={item} />)}</ul>
      <LoadMore status={status} onLoadMore={loadMore} />
    </div>
  );
}

const MESSAGES = {
  FOLLOW: 'started following you.',
  LIKE: 'liked your post.',
  COMMENT: 'commented:',
};

function Notification({ notification }) {
  const { type, actor, post, commentText, createdAt, isRead } = notification;
  const [isFollowing, setIsFollowing] = useState(actor.isFollowing);

  return (
    <li className={`-mx-2 flex items-center gap-3 rounded-lg px-2 py-3 text-sm ${isRead ? '' : 'bg-sky-50'}`}>
      <Link to={`/${actor.username}`} tabIndex={-1} aria-hidden="true"><Avatar user={actor} size="md" /></Link>
      <p className="line-clamp-3 min-w-0 flex-1 break-words">
        <Link to={`/${actor.username}`} className="font-semibold">{actor.username}</Link>{' '}
        <Link to={post ? `/p/${post.id}` : `/${actor.username}`}>{MESSAGES[type]} {commentText}</Link>{' '}
        <time dateTime={createdAt} title={new Date(createdAt).toLocaleString()} className="text-neutral-500">
          {timeAgo(createdAt)}
        </time>
      </p>
      {post ? (
        <Link to={`/p/${post.id}`} className="shrink-0">
          <img src={post.coverUrl} alt="Your post" className="size-11 rounded object-cover" />
        </Link>
      ) : (
        <FollowButton username={actor.username} isFollowing={isFollowing}
          onChange={(result) => setIsFollowing(result.isFollowing)} />
      )}
    </li>
  );
}
