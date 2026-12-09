import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router';
import { Search } from 'lucide-react';
import { getApiError } from '../api/client.js';
import { searchApi } from '../api/search.js';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import EmptyState from '../components/EmptyState.jsx';
import UserRow from '../components/UserRow.jsx';

const DEBOUNCE_MS = 250;

export default function SearchPage() {
  useDocumentTitle('Search');
  const { text, setText, query } = useSearchText();

  return (
    <div className="mx-auto max-w-xl px-4 py-8">
      <h1 className="sr-only">Search</h1>
      <label className="flex items-center gap-3 rounded-lg bg-neutral-100 px-4">
        <Search className="size-4 shrink-0 text-neutral-500" aria-hidden="true" />
        <input type="search" aria-label="Search people" placeholder="Search by username or name" autoFocus
          autoComplete="off" autoCapitalize="none" spellCheck="false" maxLength={60}
          value={text} onChange={(e) => setText(e.target.value)}
          className="min-w-0 flex-1 bg-transparent py-2.5 text-sm outline-none" />
      </label>
      <div className="mt-4">
        {query ? <Results query={query} /> : (
          <EmptyState icon={Search} title="Find people">Type a username or name to start.</EmptyState>
        )}
      </div>
    </div>
  );
}

// text is what's in the box; query is what to search for. query follows once typing pauses,
// and lives in the URL (?q=) so going back from a profile returns to the same results.
function useSearchText() {
  const [params, setParams] = useSearchParams();
  const query = params.get('q') ?? '';
  const [text, setText] = useState(query);
  const lastQuery = useRef(query);

  useEffect(() => {
    const next = text.trim();
    if (next === lastQuery.current) return;
    const timer = setTimeout(() => {
      lastQuery.current = next;
      setParams(next ? { q: next } : {}, { replace: true });
    }, DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [text, setParams]);

  // The URL changed some other way, e.g. by clicking Search in the menu: update the box to match.
  useEffect(() => {
    if (query === lastQuery.current) return;
    lastQuery.current = query;
    setText(query);
  }, [query]);

  return { text, setText, query };
}

function Results({ query }) {
  const [result, setResult] = useState(null); // { query, users } or { query, error }

  useEffect(() => {
    let cancelled = false; // so a slow, older search can't replace newer results
    searchApi.users(query)
      .then((users) => !cancelled && setResult({ query, users }))
      .catch((error) => !cancelled && setResult({ query, error }));
    return () => { cancelled = true; };
  }, [query]);

  if (!result) return null;
  if (result.error) {
    return <p role="alert" className="py-8 text-center text-sm text-red-600">{getApiError(result.error).message}</p>;
  }
  if (!result.users.length) {
    return <p role="status" className="py-8 text-center text-sm text-neutral-500">No one found for “{result.query}”.</p>;
  }
  // Keep the previous results, faded, while the next ones load.
  return (
    <ul className={result.query === query ? '' : 'opacity-50'}>
      {result.users.map((user) => <UserRow key={user.id} user={user} />)}
    </ul>
  );
}
