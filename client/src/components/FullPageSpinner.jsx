export default function FullPageSpinner() {
  return (
    <div className="min-h-screen grid place-items-center">
      <div className="size-8 rounded-full border-2 border-neutral-300 border-t-neutral-900 animate-spin" />
    </div>
  );
}
