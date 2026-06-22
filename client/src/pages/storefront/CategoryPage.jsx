import { useEffect, useMemo } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ChevronLeft, ChevronRight, Grid3X3 } from 'lucide-react';
import ProductGrid from '@/components/storefront/ProductGrid.jsx';
import { useProducts } from '@/hooks/useProducts.js';
import { useCategories } from '@/hooks/useCategories.js';
import brand from '@/brand.config.js';

export default function CategoryPage() {
  const { slug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const { categories } = useCategories();
  const page = Number(searchParams.get('page') || 1);

  const category = categories.find((c) => c.slug === slug);
  const categoryName = category?.name || slug?.replace(/-/g, ' ') || 'Category';

  const queryParams = useMemo(
    () => ({ category: slug, page, limit: 12 }),
    [slug, page]
  );

  const { products, total, pages, loading, error, fetchProducts } = useProducts(queryParams);

  useEffect(() => {
    document.title = `${categoryName} — ${brand.shopName}`;
  }, [categoryName]);

  return (
    <div className="shell-container py-10 animate-fade-in">
      <Link
        to="/products"
        className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        All products
      </Link>

      <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200/60 bg-gradient-to-r from-white via-white to-accent/[0.03] p-8 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-accent to-accent-dark text-white shadow-md shadow-accent/20">
            {category?.icon ? (
              <span className="text-2xl">{category.icon}</span>
            ) : (
              <Grid3X3 className="h-6 w-6" />
            )}
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-accent">Category</p>
            <h1 className="font-display mt-1 text-3xl font-black capitalize tracking-tight text-slate-950">
              {categoryName}
            </h1>
          </div>
        </div>
        <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-500">
          {total} product{total === 1 ? '' : 's'} in this category.
        </p>
      </div>

      <div className="mt-8">
        {error && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
            <button
              type="button"
              onClick={fetchProducts}
              className="ml-3 font-bold underline"
            >
              Retry
            </button>
          </div>
        )}

        <ProductGrid
          products={products}
          loading={loading}
          emptyMessage="No products in this category yet."
        />
      </div>

      {pages > 1 && (
        <div className="mt-8 flex items-center justify-center gap-3">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setSearchParams({ page: String(page - 1) })}
            className="btn-secondary disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
            Previous
          </button>
          <span className="text-sm font-semibold text-slate-500">
            Page {page} of {pages}
          </span>
          <button
            type="button"
            disabled={page >= pages}
            onClick={() => setSearchParams({ page: String(page + 1) })}
            className="btn-secondary disabled:opacity-40"
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
