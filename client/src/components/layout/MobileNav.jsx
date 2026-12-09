import { Link, NavLink } from 'react-router';
import { LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import Avatar from '../Avatar.jsx';
import NavIcon from './NavIcon.jsx';
import { NAV_ITEMS } from './navItems.js';

// Phone navigation: a top bar with the logo and a bottom tab bar.
export function MobileTopBar() {
  const { logout } = useAuth();
  return (
    <header className="fixed inset-x-0 top-0 z-30 flex h-14 items-center justify-between border-b border-neutral-200 bg-white px-4 md:hidden">
      <Link to="/" className="text-xl font-semibold tracking-tight">Snapgram</Link>
      <button onClick={logout} aria-label="Log out" className="rounded-full p-2 hover:bg-neutral-100">
        <LogOut className="size-5" />
      </button>
    </header>
  );
}

export function MobileTabBar() {
  const { user } = useAuth();
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 flex h-14 items-center justify-around border-t border-neutral-200 bg-white md:hidden">
      {NAV_ITEMS.map((item) => (
        <NavLink key={item.to} to={item.to} end={item.end} className="p-3">
          {({ isActive }) => (
            <>
              <NavIcon item={item} isActive={isActive} />
              <span className="sr-only">{item.label}</span>
            </>
          )}
        </NavLink>
      ))}
      <NavLink to={`/${user.username}`} aria-label="Profile" className="p-3">
        {({ isActive }) => <Avatar user={user} size="xs" ring={isActive} />}
      </NavLink>
    </nav>
  );
}
