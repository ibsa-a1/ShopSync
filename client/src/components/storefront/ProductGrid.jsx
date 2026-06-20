import { Package } from 'lucide-react';
import { SkeletonCard } from '@/components/common/Loader.jsx';
import ProductCard from '@/components/storefront/ProductCard.jsx';

export default function ProductGrid({ products = [], loading = false, emptyMessage = 'No products found.' }) {
  if (loading) {
    return (
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-white/80 p-12 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-accent-light text-accent">
          <Package className="h-7 w-7" />
        </div>
        <p className="font-display mt-4 text-lg font-bold text-ink">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {products.map((product) => (
        <ProductCard key={product._id} product={product} />
      ))}
    </div>
  );
}
