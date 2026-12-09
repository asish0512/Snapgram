import { useEffect, useRef, useState } from 'react';
import { Link, NavLink } from 'react-router';
import { Camera, LogOut, Menu } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import Avatar from '../Avatar.jsx';
import NavIcon from './NavIcon.jsx';
import { NAV_ITEMS } from './navItems.js';

const itemClass = ({ isActive }) =>
  `flex items-center gap-4 rounded-lg p-3 transition hover:bg-neutral-100 ${isActive ? 'font-semibold' : ''}`;

// Desktop/tablet navigation: icons only on medium screens, icons + labels on large screens.
export default function Sidebar() {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  // Close the "More" menu when clicking anywhere else.
  useEffect(() => {
    if (!menuOpen) return;
    const close = (e) => !menuRef.current?.contains(e.target) && setMenuOpen(false);
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [menuOpen]);

  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-[72px] flex-col border-r border-neutral-200 bg-white px-3 py-6 md:flex xl:w-60">
      <Link to="/" className="mb-8 flex h-10 items-center px-3" aria-label="Snapgram home">
        <Camera className="size-6 xl:hidden" />
        <span className="hidden text-2xl font-semibold tracking-tight xl:inline">Snapgram</span>
      </Link>

      <nav className="flex flex-1 flex-col gap-1">
        {NAV_ITEMS.map((item) => (
          <NavLink key={item.to} to={item.to} end={item.end} className={itemClass} title={item.label}>
            {({ isActive }) => (
              <>
                <NavIcon item={item} isActive={isActive} />
                <span className="sr-only xl:not-sr-only">{item.label}</span>
              </>
            )}
          </NavLink>
        ))}
        <NavLink to={`/${user.username}`} className={itemClass} title="Profile">
          {({ isActive }) => (
            <>
              <Avatar user={user} size="xs" ring={isActive} />
              <span className="hidden xl:inline">Profile</span>
            </>
          )}
        </NavLink>
      </nav>

      <div ref={menuRef} className="relative">
        {menuOpen && (
          <div role="menu" className="absolute bottom-full left-0 mb-2 w-56 rounded-xl border border-neutral-200 bg-white p-2 shadow-lg">
            <button role="menuitem" onClick={logout}
              className="flex w-full items-center gap-3 rounded-lg p-3 text-left text-sm hover:bg-neutral-100">
              <LogOut className="size-5" /> Log out
            </button>
          </div>
        )}
        <button onClick={() => setMenuOpen((o) => !o)} aria-expanded={menuOpen} aria-haspopup="menu" title="More"
          className={`flex w-full items-center gap-4 rounded-lg p-3 hover:bg-neutral-100 ${menuOpen ? 'font-semibold' : ''}`}>
          <Menu className="size-6 shrink-0" strokeWidth={menuOpen ? 2.5 : 1.75} />
          <span className="hidden xl:inline">More</span>
        </button>
      </div>
    </aside>
  );
}
