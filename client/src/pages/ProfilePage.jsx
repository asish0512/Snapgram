import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { Camera, CircleAlert } from 'lucide-react';
import { getApiError } from '../api/client.js';
import { usersApi } from '../api/users.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { usePagedList } from '../hooks/usePagedList.js';
import Avatar from '../components/Avatar.jsx';
import EmptyState from '../components/EmptyState.jsx';
import FollowButton from '../components/FollowButton.jsx';
import FullPageSpinner from '../components/FullPageSpinner.jsx';
import LoadMore from '../components/LoadMore.jsx';
import PostGrid from '../components/PostGrid.jsx';
import NotFoundPage from './NotFoundPage.jsx';

export default function ProfilePage() {
  const { username } = useParams();
  // The key starts fresh for each person, so one profile never shows another's data.
  return <ProfileLoader key={username} username={username} />;
}

function ProfileLoader({ username }) {
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    usersApi.profile(username)
      .then((data) => !cancelled && setProfile(data))
      .catch((err) => !cancelled && setError(err));
    return () => { cancelled = true; };
  }, [username]);

  if (error?.response?.status === 404) return <NotFoundPage />;
  if (error) {
    return <EmptyState icon={CircleAlert} title="Couldn't load this profile">{getApiError(error).message}</EmptyState>;
  }
  if (!profile) return <FullPageSpinner />;

  const handleFollowChange = ({ isFollowing, followers }) =>
    setProfile((p) => ({ ...p, isFollowing, counts: { ...p.counts, followers } }));
  return <Profile profile={profile} onFollowChange={handleFollowChange} />;
}

function Profile({ profile, onFollowChange }) {
  const { username, fullName, bio, isMe, isFollowing, counts } = profile;
  useDocumentTitle(`@${username}`);

  return (
    <div className="mx-auto max-w-4xl py-8 md:px-4">
      <header className="px-4 pb-8 md:px-10">
        <div className="flex items-center gap-6 md:gap-16">
          <Avatar user={profile} size="lg" className="md:size-36 md:text-5xl" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
              <h1 className="min-w-0 truncate text-xl">{username}</h1>
              {isMe ? (
                <Link to="/accounts/edit" className="rounded-lg bg-neutral-100 px-4 py-1.5 text-sm font-semibold hover:bg-neutral-200">
                  Edit profile
                </Link>
              ) : (
                <FollowButton username={username} isFollowing={isFollowing} onChange={onFollowChange} />
              )}
            </div>
            <Stats username={username} counts={counts} className="mt-5 hidden gap-10 md:flex" />
            <Bio fullName={fullName} bio={bio} className="mt-5 hidden md:block" />
          </div>
        </div>
        <Bio fullName={fullName} bio={bio} className="mt-5 md:hidden" />
      </header>
      <Stats username={username} counts={counts} className="flex justify-around border-t border-neutral-200 py-3 text-center text-sm md:hidden" />
      <div className="border-t border-neutral-200 pt-1 md:pt-4">
        <ProfilePosts username={username} isMe={isMe} />
      </div>
    </div>
  );
}

function Stats({ username, counts, className }) {
  const stats = [
    [counts.posts, counts.posts === 1 ? 'post' : 'posts', null],
    [counts.followers, counts.followers === 1 ? 'follower' : 'followers', `/${username}/followers`],
    [counts.following, 'following', `/${username}/following`],
  ];
  return (
    <ul className={className}>
      {stats.map(([count, label, to]) => {
        const text = <><span className="font-semibold">{count.toLocaleString()}</span> {label}</>;
        return <li key={label}>{to ? <Link to={to} className="hover:opacity-60">{text}</Link> : text}</li>;
      })}
    </ul>
  );
}

function Bio({ fullName, bio, className }) {
  if (!fullName && !bio) return null;
  return (
    <div className={`text-sm ${className}`}>
      {fullName && <p className="font-semibold">{fullName}</p>}
      {bio && <p className="whitespace-pre-wrap break-words">{bio}</p>}
    </div>
  );
}

function ProfilePosts({ username, isMe }) {
  const fetchPage = useCallback((cursor) => usersApi.posts(username, cursor), [username]);
  const { items, status, loadMore } = usePagedList(fetchPage);

  if (status === 'done' && items.length === 0) {
    return (
      <EmptyState icon={Camera} title={isMe ? 'Share photos' : 'No posts yet'}>
        {isMe && (
          <>
            <p>When you share photos, they will appear on your profile.</p>
            <Link to="/create" className="mt-3 inline-block font-semibold text-sky-600">Share your first photo</Link>
          </>
        )}
      </EmptyState>
    );
  }
  return (
    <>
      <PostGrid posts={items} />
      <LoadMore status={status} onLoadMore={loadMore} />
    </>
  );
}
