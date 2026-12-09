import { createContext, useContext, useEffect, useState } from 'react';
import { notificationsApi } from '../api/notifications.js';

const UnreadContext = createContext(null);
const POLL_MS = 30_000;

// Keeps the unread notification count for the menu badge, checking every 30 seconds
// while the tab is visible and whenever you come back to it.
export function UnreadProvider({ children }) {
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const check = () => {
      if (document.hidden) return;
      notificationsApi.unreadCount()
        .then((count) => !cancelled && setUnread(count))
        .catch(() => {}); // a missed check isn't worth showing; the next one will catch up
    };
    check();
    const timer = setInterval(check, POLL_MS);
    document.addEventListener('visibilitychange', check);
    return () => {
      cancelled = true;
      clearInterval(timer);
      document.removeEventListener('visibilitychange', check);
    };
  }, []);

  return <UnreadContext.Provider value={{ unread, setUnread }}>{children}</UnreadContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useUnread() {
  const ctx = useContext(UnreadContext);
  if (!ctx) throw new Error('useUnread must be used inside <UnreadProvider>');
  return ctx;
}
