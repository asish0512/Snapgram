import { Images } from 'lucide-react';

// Square thumbnails, three per row. Tiles become links once posts have their own page.
export default function PostGrid({ posts }) {
  return (
    <ul className="grid grid-cols-3 gap-1">
      {posts.map((post) => (
        <li key={post.id} className="relative aspect-square bg-neutral-100">
          <img src={post.coverUrl} alt={post.caption || 'Post'} loading="lazy" className="size-full object-cover" />
          {post.mediaCount > 1 && (
            <Images aria-label={`${post.mediaCount} photos`} className="absolute right-2 top-2 size-5 text-white drop-shadow" />
          )}
        </li>
      ))}
    </ul>
  );
}
