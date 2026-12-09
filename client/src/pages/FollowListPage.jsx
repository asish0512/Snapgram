import { useCallback } from 'react';
import { Link, NavLink, useParams } from 'react-router';
import { ArrowLeft, Users } from 'lucide-react';
import { usersApi } from '../api/users.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { usePagedList } from '../hooks/usePagedList.js';
import EmptyState from '../components/EmptyState.jsx';
import LoadMore from '../components/LoadMore.jsx';
import UserRow from '../components/UserRow.jsx';
import NotFoundPage from './NotFoundPage.jsx';

const LISTS = {
  followers: { label: 'Followers', fetch: usersApi.followers, empty: 'No followers yet' },
  following: { label: 'Following', fetch: usersApi.following, empty: 'Not following anyone yet' },
};

const tabClass = ({ isActive }) =>
  `flex-1 border-b-2 py-3 text-center text-sm font-semibold
   ${isActive ? 'border-neutral-900' : 'border-transparent text-neutral-500 hover:text-neutral-900'}`;

// list is 'followers' or 'following'.
export default function FollowListPage({ list }) {
  const { username } = useParams();
  // The key starts fresh when switching person or tab.
  return <FollowList key={`${username}/${list}`} username={username} list={list} />;
}

function FollowList({ username, list }) {
  const { label, fetch, empty } = LISTS[list];
  useDocumentTitle(`${label} of @${username}`);
  const fetchPage = useCallback((cursor) => fetch(username, cursor), [fetch, username]);
  const { items, status, error, loadMore } = usePagedList(fetchPage);

  if (error?.response?.status === 404) return <NotFoundPage />;
  return (
    <div className="mx-auto max-w-xl px-4 py-6">
      <header className="flex items-center gap-3">
        <Link to={`/${username}`} aria-label="Back to profile" className="rounded-full p-2 hover:bg-neutral-100">
          <ArrowLeft className="size-5" />
        </Link>
        <h1 className="min-w-0 truncate text-lg font-semibold">{username}</h1>
      </header>
      <nav aria-label="Follow lists" className="mb-3 mt-2 flex border-b border-neutral-200">
        <NavLink to={`/${username}/followers`} replace className={tabClass}>Followers</NavLink>
        <NavLink to={`/${username}/following`} replace className={tabClass}>Following</NavLink>
      </nav>
      {status === 'done' && items.length === 0
        ? <EmptyState icon={Users} title={empty} />
        : <ul>{items.map((user) => <UserRow key={user.id} user={user} />)}</ul>}
      <LoadMore status={status} onLoadMore={loadMore} />
    </div>
  );
}
