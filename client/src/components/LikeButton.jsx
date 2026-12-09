import { useState } from 'react';
import { Heart } from 'lucide-react';
import { postsApi } from '../api/posts.js';

// Fills in straight away, then settles on the server's count, or goes back if the request fails.
export default function LikeButton({ post }) {
  const [like, setLike] = useState({ isLiked: post.isLiked, likeCount: post.likeCount });
  const [busy, setBusy] = useState(false);
  const { isLiked, likeCount } = like;

  async function toggle() {
    if (busy) return;
    setBusy(true);
    setLike({ isLiked: !isLiked, likeCount: likeCount + (isLiked ? -1 : 1) });
    try {
      setLike(await (isLiked ? postsApi.unlike(post.id) : postsApi.like(post.id)));
    } catch {
      setLike(like);
    } finally {
      setBusy(false);
    }
  }

  return (
    <button type="button" onClick={toggle} aria-pressed={isLiked}
      aria-label={`Like, ${likeCount} ${likeCount === 1 ? 'like' : 'likes'}`}
      className="flex items-center gap-2 font-semibold hover:opacity-60">
      <Heart className={`size-6 ${isLiked ? 'fill-red-500 text-red-500' : ''}`} strokeWidth={1.75} />
      {likeCount.toLocaleString()}
    </button>
  );
}
