import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { getApiError } from '../api/client.js';
import { postsApi } from '../api/posts.js';

export default function DeletePostButton({ postId, onDeleted }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  async function handleClick() {
    if (!window.confirm('Delete this post? Its photos, likes and comments will be gone for good.')) return;
    setError(null);
    setBusy(true);
    try {
      await postsApi.remove(postId);
      onDeleted();
    } catch (err) {
      setError(getApiError(err).message);
      setBusy(false);
    }
  }

  return (
    <div className="ml-auto flex shrink-0 items-center gap-2">
      {error && <p role="alert" className="text-xs text-red-600">{error}</p>}
      <button type="button" onClick={handleClick} disabled={busy} aria-label="Delete post" title="Delete post"
        className="rounded-full p-2 text-neutral-500 hover:bg-neutral-100 hover:text-red-600 disabled:opacity-50">
        <Trash2 className="size-5" />
      </button>
    </div>
  );
}
