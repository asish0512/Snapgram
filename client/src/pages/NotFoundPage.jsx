import { Link } from 'react-router';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';

export default function NotFoundPage() {
  useDocumentTitle('Page not found');
  return (
    <div className="px-6 py-20 text-center">
      <h1 className="text-2xl font-semibold">Sorry, this page isn&apos;t available.</h1>
      <p className="mt-4 text-neutral-500">
        The link may be broken, or the page may have been removed.{' '}
        <Link to="/" className="text-sky-600">Go back to Snapgram.</Link>
      </p>
    </div>
  );
}
