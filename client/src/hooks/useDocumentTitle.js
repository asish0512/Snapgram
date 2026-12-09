import { useEffect } from 'react';

// Sets the browser tab title, e.g. "Search • Snapgram".
export function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} • Snapgram` : 'Snapgram';
  }, [title]);
}
