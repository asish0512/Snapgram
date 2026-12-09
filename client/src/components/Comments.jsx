import { useCallback, useState } from 'react';
import { Link } from 'react-router';
import { Trash2 } from 'lucide-react';
import { getApiError } from '../api/client.js';
import { postsApi } from '../api/posts.js';
import { usePagedList } from '../hooks/usePagedList.js';
import { timeAgo } from '../utils/timeAgo.js';
import Avatar from './Avatar.jsx';
import LoadMore from './LoadMore.jsx';

const MAX_COMMENT = 1000;

// onCountChange receives +1 or -1 so the page can keep its comment count right.
export default function Comments({ postId, onCountChange }) {
  const fetchPage = useCallback((cursor) => postsApi.comments(postId, cursor), [postId]);
  const { items, status, loadMore, updateItems } = usePagedList(fetchPage);

  async function add(text) {
    const comment = await postsApi.addComment(postId, text);
    updateItems((comments) => [comment, ...comments]);
    onCountChange(1);
  }

  async function remove(id) {
    await postsApi.deleteComment(postId, id);
    updateItems((comments) => comments.filter((comment) => comment.id !== id));
    onCountChange(-1);
  }

  return (
    <section aria-label="Comments">
      <CommentForm onAdd={add} />
      <ul>{items.map((comment) => <Comment key={comment.id} comment={comment} onRemove={remove} />)}</ul>
      {status === 'done' && items.length === 0 && (
        <p className="py-8 text-center text-sm text-neutral-500">No comments yet. Start the conversation.</p>
      )}
      <LoadMore status={status} onLoadMore={loadMore} />
    </section>
  );
}

function CommentForm({ onAdd }) {
  const [text, setText] = useState('');
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (submitting || !text.trim()) return;
    setError(null);
    setSubmitting(true);
    try {
      await onAdd(text);
      setText('');
    } catch (err) {
      const { message, fields } = getApiError(err);
      setError(fields.text?.[0] ?? message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="border-b border-neutral-200 py-3">
      <div className="flex items-center gap-3">
        <input aria-label="Add a comment" placeholder="Add a comment..." maxLength={MAX_COMMENT} autoComplete="off"
          value={text} onChange={(e) => setText(e.target.value)} readOnly={submitting}
          className="min-w-0 flex-1 py-1.5 text-sm outline-none" />
        <button type="submit" disabled={submitting || !text.trim()}
          className="text-sm font-semibold text-sky-600 disabled:opacity-40">
          Post
        </button>
      </div>
      {error && <p role="alert" className="mt-1 text-sm text-red-600">{error}</p>}
    </form>
  );
}

function Comment({ comment, onRemove }) {
  const { id, author, text, createdAt, canDelete } = comment;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  async function handleDelete() {
    if (!window.confirm('Delete this comment?')) return;
    setError(null);
    setBusy(true);
    try {
      await onRemove(id);
    } catch (err) {
      setError(getApiError(err).message);
      setBusy(false);
    }
  }

  return (
    <li className="flex items-start gap-3 py-3 text-sm">
      <Link to={`/${author.username}`} tabIndex={-1} aria-hidden="true"><Avatar user={author} size="sm" /></Link>
      <div className="min-w-0 flex-1">
        <p className="whitespace-pre-wrap break-words">
          <Link to={`/${author.username}`} className="font-semibold">{author.username}</Link> {text}
        </p>
        <time dateTime={createdAt} title={new Date(createdAt).toLocaleString()} className="text-xs text-neutral-500">
          {timeAgo(createdAt)}
        </time>
        {error && <p role="alert" className="text-xs text-red-600">{error}</p>}
      </div>
      {canDelete && (
        <button type="button" onClick={handleDelete} disabled={busy} aria-label={`Delete comment by ${author.username}`}
          className="p-1 text-neutral-400 hover:text-red-600 disabled:opacity-50">
          <Trash2 className="size-4" />
        </button>
      )}
    </li>
  );
}
