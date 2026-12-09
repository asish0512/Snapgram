import { useUnread } from '../../context/UnreadContext.jsx';

// A menu icon, with the unread count on top for items that have showsUnread.
export default function NavIcon({ item, isActive }) {
  const { unread } = useUnread();
  const Icon = item.icon;
  return (
    <span className="relative shrink-0">
      <Icon className="size-6" strokeWidth={isActive ? 2.5 : 1.75} />
      {item.showsUnread && unread > 0 && (
        <span className="absolute -right-2 -top-1.5 min-w-4.5 rounded-full bg-red-500 px-1 text-center text-[11px] font-semibold leading-4.5 text-white">
          {unread > 99 ? '99+' : unread}<span className="sr-only"> unread</span>
        </span>
      )}
    </span>
  );
}
