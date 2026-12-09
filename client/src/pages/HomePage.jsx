import { Home } from 'lucide-react';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import EmptyState from '../components/EmptyState.jsx';

export default function HomePage() {
  useDocumentTitle(null);
  return (
    <div className="mx-auto max-w-xl">
      <EmptyState icon={Home} title="Your feed">
        Posts from people you follow will appear here. (Built in Step 8.)
      </EmptyState>
    </div>
  );
}
