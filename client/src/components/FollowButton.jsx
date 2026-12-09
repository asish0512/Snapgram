import { useState } from 'react';
import { usersApi } from '../api/users.js';
import { getApiError } from '../api/client.js';

// The parent owns isFollowing; onChange receives { isFollowing, followers } once the server confirms.
export default function FollowButton({ username, isFollowing, onChange }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  async function toggle() {
    setError(null);
    setBusy(true);
    try {
      onChange(await (isFollowing ? usersApi.unfollow(username) : usersApi.follow(username)));
    } catch (err) {
      setError(getApiError(err).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="shrink-0">
      <button type="button" onClick={toggle} disabled={busy}
        aria-label={`${isFollowing ? 'Unfollow' : 'Follow'} ${username}`}
        className={`rounded-lg px-5 py-1.5 text-sm font-semibold transition disabled:opacity-50
          ${isFollowing ? 'bg-neutral-100 hover:bg-neutral-200' : 'bg-sky-500 text-white hover:bg-sky-600'}`}>
        {isFollowing ? 'Following' : 'Follow'}
      </button>
      {error && <p role="alert" className="mt-1 max-w-48 text-xs text-red-600">{error}</p>}
    </div>
  );
}
