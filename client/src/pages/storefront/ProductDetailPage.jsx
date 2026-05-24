import { useParams } from 'react-router-dom';

export default function ProductDetailPage() {
  const { id } = useParams();
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900">Product Detail</h1>
      <p className="mt-2 text-sm text-gray-500">Product ID: {id}</p>
      <p className="mt-1 text-sm text-gray-500">Full product detail coming in Phase 4.</p>
    </div>
  );
}
