import { Link } from 'react-router';

// Shared card layout for the login and sign-up pages.
export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-3 bg-neutral-50 px-4 py-10">
      <div className="w-full max-w-sm rounded-2xl border border-neutral-200 bg-white px-8 py-10 shadow-sm">
        <Link to="/" className="block text-center text-3xl font-semibold tracking-tight">Snapgram</Link>
        {title && <h1 className="mt-6 text-center text-lg font-medium">{title}</h1>}
        {subtitle && <p className="mt-1 text-center text-sm text-neutral-500">{subtitle}</p>}
        <div className="mt-6">{children}</div>
      </div>
      <div className="w-full max-w-sm rounded-2xl border border-neutral-200 bg-white px-8 py-5 text-center text-sm">
        {footer}
      </div>
    </main>
  );
}
