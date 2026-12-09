import { Search } from 'lucide-react';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import EmptyState from '../components/EmptyState.jsx';

export default function SearchPage() {
  useDocumentTitle('Search');
  return (
    <div className="mx-auto max-w-xl">
      <EmptyState icon={Search} title="Search">
        Find people by username. (Built in Step 11.)
      </EmptyState>
    </div>
  );
}
