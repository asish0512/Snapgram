// Centered icon + message, used for "nothing here yet" and placeholder screens.
export default function EmptyState({ icon: Icon, title, children }) {
  return (
    <div className="flex flex-col items-center gap-3 px-6 py-20 text-center">
      {Icon && (
        <div className="grid size-16 place-items-center rounded-full border-2 border-neutral-900">
          <Icon className="size-8" strokeWidth={1.5} />
        </div>
      )}
      <h2 className="text-xl font-semibold">{title}</h2>
      {children && <div className="max-w-sm text-sm text-neutral-500">{children}</div>}
    </div>
  );
}
