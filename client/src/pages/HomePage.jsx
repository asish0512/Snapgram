import { Link } from 'react-router';
import { Camera } from 'lucide-react';
import { feedApi } from '../api/feed.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { usePagedList } from '../hooks/usePagedList.js';
import EmptyState from '../components/EmptyState.jsx';
import LoadMore from '../components/LoadMore.jsx';
import PostCard from '../components/PostCard.jsx';

export default function HomePage() {
  useDocumentTitle(null);
  const { items, status, loadMore } = usePagedList(feedApi.page);

  return (
    <div className="mx-auto max-w-lg px-4 md:py-4">
      <h1 className="sr-only">Your feed</h1>
      {items.map((post) => <PostCard key={post.id} post={post} />)}
      {status === 'done' && (items.length === 0 ? (
        <EmptyState icon={Camera} title="Welcome to Snapgram">
          <p>Your posts and posts from people you follow will appear here.</p>
          <Link to="/create" className="mt-3 inline-block font-semibold text-sky-600">Share a photo</Link>
        </EmptyState>
      ) : (
        <p className="py-10 text-center text-sm text-neutral-500">You&apos;re all caught up</p>
      ))}
      <LoadMore status={status} onLoadMore={loadMore} />
    </div>
  );
}
