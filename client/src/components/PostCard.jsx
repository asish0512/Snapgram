import { useState } from 'react';
import { Link } from 'react-router';
import { timeAgo } from '../utils/timeAgo.js';
import Avatar from './Avatar.jsx';
import ImageCarousel from './ImageCarousel.jsx';

// One post in the feed. Like and comment buttons will go under the photo.
export default function PostCard({ post }) {
  const { author, caption, createdAt, media } = post;
  const [index, setIndex] = useState(0);

  return (
    <article className="border-b border-neutral-200 py-5">
      <header className="mb-3 flex items-center gap-3 text-sm">
        <Link to={`/${author.username}`} className="flex min-w-0 items-center gap-3 font-semibold">
          <Avatar user={author} size="sm" />
          <span className="truncate">{author.username}</span>
        </Link>
        <time dateTime={createdAt} title={new Date(createdAt).toLocaleString()} className="shrink-0 text-neutral-500">
          {timeAgo(createdAt)}
        </time>
      </header>
      <ImageCarousel images={media} index={index} onIndexChange={setIndex} alt={`Photo by ${author.username}`} />
      {caption && <Caption username={author.username} text={caption} />}
    </article>
  );
}

// Long captions are cut to two lines until "more" is clicked.
function Caption({ username, text }) {
  const isLong = text.length > 120 || text.split('\n').length > 2;
  const [expanded, setExpanded] = useState(!isLong);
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
