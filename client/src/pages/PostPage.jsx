import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { CircleAlert } from 'lucide-react';
import { getApiError } from '../api/client.js';
import { postsApi } from '../api/posts.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import Comments from '../components/Comments.jsx';
import DeletePostButton from '../components/DeletePostButton.jsx';
import EmptyState from '../components/EmptyState.jsx';
import FullPageSpinner from '../components/FullPageSpinner.jsx';
import PostCard from '../components/PostCard.jsx';
import NotFoundPage from './NotFoundPage.jsx';

export default function PostPage() {
  const { postId } = useParams();
  return <PostLoader key={postId} postId={postId} />;
}

function PostLoader({ postId }) {
  const [post, setPost] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    postsApi.get(postId)
      .then((data) => !cancelled && setPost(data))
      .catch((err) => !cancelled && setError(err));
    return () => { cancelled = true; };
  }, [postId]);

  if (error?.response?.status === 404) return <NotFoundPage />;
  if (error) {
    return <EmptyState icon={CircleAlert} title="Couldn't load this post">{getApiError(error).message}</EmptyState>;
  }
  if (!post) return <FullPageSpinner />;

  const handleCountChange = (change) => setPost((p) => ({ ...p, commentCount: p.commentCount + change }));
  return <PostDetail post={post} onCommentCountChange={handleCountChange} />;
}

function PostDetail({ post, onCommentCountChange }) {
  useDocumentTitle(`Post by @${post.author.username}`);
  const { user } = useAuth();
  const navigate = useNavigate();
  const isMine = user.id === post.author.id;
  return (
    <div className="mx-auto max-w-lg px-4 md:py-4">
      <PostCard post={post} detail actions={isMine && (
        <DeletePostButton postId={post.id} onDeleted={() => navigate(`/${user.username}`, { replace: true })} />
      )} />
      <Comments postId={post.id} onCountChange={onCommentCountChange} />
    </div>
  );
}
