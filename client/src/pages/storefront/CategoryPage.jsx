import { useParams } from 'react-router-dom';

export default function CategoryPage() {
  const { slug } = useParams();
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 capitalize">{slug.replace(/-/g, ' ')}</h1>
      <p className="mt-2 text-sm text-gray-500">Category products coming in Phase 4.</p>
    </div>
  );
}
