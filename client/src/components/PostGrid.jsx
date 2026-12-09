import { Link } from 'react-router';
import { Images } from 'lucide-react';

// Square thumbnails, three per row, each linking to its post.
export default function PostGrid({ posts }) {
  return (
    <ul className="grid grid-cols-3 gap-1">
      {posts.map((post) => (
        <li key={post.id} className="relative aspect-square bg-neutral-100">
          <Link to={`/p/${post.id}`} className="block size-full transition hover:brightness-90">
            <img src={post.coverUrl} alt={post.caption || 'Post'} loading="lazy" className="size-full object-cover" />
          </Link>
          {post.mediaCount > 1 && (
            <Images aria-label={`${post.mediaCount} photos`} className="pointer-events-none absolute right-2 top-2 size-5 text-white drop-shadow" />
          )}
        </li>
      ))}
    </ul>
  );
}
