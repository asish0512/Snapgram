const SIZES = {
  xs: 'size-6 text-[10px]',
  sm: 'size-8 text-xs',
  md: 'size-11 text-sm',
  lg: 'size-20 text-2xl',
  xl: 'size-36 text-5xl',
};

// Shows the user's photo, or their first initial on a colored circle when there is none.
export default function Avatar({ user, size = 'md', ring = false, className = '' }) {
  const base = `${SIZES[size]} shrink-0 rounded-full object-cover ${ring ? 'ring-2 ring-neutral-900 ring-offset-2' : ''} ${className}`;
  if (user?.avatarUrl) {
    return <img src={user.avatarUrl} alt={`${user.username}'s profile picture`} className={base} />;
  }
  const initial = (user?.fullName || user?.username || '?').charAt(0).toUpperCase();
  return (
    <span aria-hidden="true" className={`${base} grid place-items-center bg-gradient-to-br from-sky-400 to-indigo-500 font-semibold text-white`}>
      {initial}
    </span>
  );
}
