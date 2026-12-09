import { useState } from 'react';
import { Link } from 'react-router';
import Avatar from './Avatar.jsx';
import FollowButton from './FollowButton.jsx';

// One person in a list: photo, names, and a follow button unless it's you.
export default function UserRow({ user }) {
  const [isFollowing, setIsFollowing] = useState(user.isFollowing);
  return (
    <li className="flex items-center gap-3 py-2">
      <Link to={`/${user.username}`} className="flex min-w-0 flex-1 items-center gap-3">
        <Avatar user={user} size="md" />
        <span className="min-w-0 text-sm">
          <span className="block truncate font-semibold">{user.username}</span>
          {user.fullName && <span className="block truncate text-neutral-500">{user.fullName}</span>}
        </span>
      </Link>
      {!user.isMe && (
        <FollowButton username={user.username} isFollowing={isFollowing}
          onChange={(result) => setIsFollowing(result.isFollowing)} />
      )}
    </li>
  );
}
