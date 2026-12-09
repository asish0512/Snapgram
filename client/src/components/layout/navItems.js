import { Heart, Home, Search, PlusSquare } from 'lucide-react';

// The main sections. Profile is added separately because it shows the user's avatar.
export const NAV_ITEMS = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/search', label: 'Search', icon: Search },
  { to: '/notifications', label: 'Notifications', icon: Heart, showsUnread: true },
  { to: '/create', label: 'Create', icon: PlusSquare },
];
