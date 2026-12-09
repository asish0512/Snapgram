import { useEffect, useRef } from 'react';

// Goes at the end of a list from usePagedList: loads the next page as it scrolls into view.
export default function LoadMore({ status, onLoadMore }) {
  if (status === 'done') return null;
  return (
    <div className="grid min-h-20 place-items-center">
      {status === 'loading' && (
        <div role="status" aria-label="Loading" className="size-6 animate-spin rounded-full border-2 border-neutral-300 border-t-neutral-900" />
      )}
      {status === 'idle' && <Sentinel onVisible={onLoadMore} />}
      {status === 'error' && (
        <p role="alert" className="text-sm text-neutral-500">
          Couldn&apos;t load this list.{' '}
          <button type="button" onClick={onLoadMore} className="font-semibold text-sky-600">Try again</button>
        </p>
      )}
    </div>
  );
}

function Sentinel({ onVisible }) {
  const ref = useRef(null);
  const latest = useRef(onVisible);
  useEffect(() => { latest.current = onVisible; }, [onVisible]);
  useEffect(() => {
    // Start 400px early so the next items are usually there before you reach them.
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && latest.current(), { rootMargin: '400px' });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return <div ref={ref} className="h-px w-full" />;
}
