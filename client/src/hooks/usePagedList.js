import { useEffect, useState } from 'react';

// Loads a list page by page. fetchPage(cursor) must resolve to { items, nextCursor } and
// be a stable function: defined outside the component, or wrapped in useCallback.
// status is 'loading', 'idle' (more to load), 'done' or 'error'; error is why it failed.
export function usePagedList(fetchPage) {
  const [{ items, cursor, status, error }, setState] = useState({ items: [], cursor: undefined, status: 'loading', error: null });

  useEffect(() => {
    if (status !== 'loading') return;
    let cancelled = false;
    fetchPage(cursor)
      .then((page) => {
        if (cancelled) return;
        setState((s) => ({
          items: [...s.items, ...page.items.filter((item) => !s.items.some((existing) => existing.id === item.id))],
          cursor: page.nextCursor,
          status: page.nextCursor ? 'idle' : 'done',
          error: null,
        }));
      })
      .catch((err) => !cancelled && setState((s) => ({ ...s, status: 'error', error: err })));
    return () => { cancelled = true; };
  }, [fetchPage, cursor, status]);

  const loadMore = () =>
    setState((s) => (s.status === 'idle' || s.status === 'error' ? { ...s, status: 'loading' } : s));

  // For showing an added or deleted item without reloading: updateItems((items) => newItems)
  const updateItems = (update) => setState((s) => ({ ...s, items: update(s.items) }));

  return { items, status, error, loadMore, updateItems };
}
