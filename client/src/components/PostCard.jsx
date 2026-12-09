import { useState } from 'react';
import { Link } from 'react-router';
import { MessageCircle } from 'lucide-react';
import { timeAgo } from '../utils/timeAgo.js';
import Avatar from './Avatar.jsx';
import ImageCarousel from './ImageCarousel.jsx';
import LikeButton from './LikeButton.jsx';

// One post, in the feed or (with detail) at the top of its own page.
// actions goes at the right of the header.
export default function PostCard({ post, detail = false, actions }) {
  const { id, author, caption, createdAt, media, commentCount } = post;
  const [index, setIndex] = useState(0);

  return (
    <article className="border-b border-neutral-200 py-5">
      <header className="mb-3 flex items-center gap-3 text-sm">
        <Link to={`/${author.username}`} className="flex min-w-0 items-center gap-3 font-semibold">
          <Avatar user={author} size="sm" />
          <span className="truncate">{author.username}</span>
        </Link>
        <Link to={`/p/${id}`} className="shrink-0 text-neutral-500">
          <time dateTime={createdAt} title={new Date(createdAt).toLocaleString()}>{timeAgo(createdAt)}</time>
        </Link>
        {actions}
      </header>
      <ImageCarousel images={media} index={index} onIndexChange={setIndex} alt={`Photo by ${author.username}`} />
      <div className="mt-3 flex items-center gap-5 text-sm">
        <LikeButton post={post} />
        <Link to={`/p/${id}`} className="flex items-center gap-2 font-semibold hover:opacity-60"
          aria-label={`${commentCount} ${commentCount === 1 ? 'comment' : 'comments'}`}>
          <MessageCircle className="size-6" strokeWidth={1.75} /> {commentCount.toLocaleString()}
        </Link>
      </div>
      {caption && <Caption username={author.username} text={caption} startExpanded={detail} />}
    </article>
  );
}

// Long captions are cut to two lines until "more" is clicked.
function Caption({ username, text, startExpanded }) {
  const isLong = text.length > 120 || text.split('\n').length > 2;
  const [expanded, setExpanded] = useState(startExpanded || !isLong);
  return (
    <div className="mt-3 text-sm">
      <p className={`whitespace-pre-wrap break-words ${expanded ? '' : 'line-clamp-2'}`}>
        <Link to={`/${username}`} className="font-semibold">{username}</Link> {text}
      </p>
      {!expanded && (
        <button type="button" onClick={() => setExpanded(true)} className="text-neutral-500">more</button>
      )}
    </div>
  );
}
