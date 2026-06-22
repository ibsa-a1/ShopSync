import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Filter } from 'lucide-react';
import StorefrontPageHeader from '@/components/common/StorefrontPageHeader.jsx';
import SearchBar from '@/components/storefront/SearchBar.jsx';
import SortControls from '@/components/storefront/SortControls.jsx';
import FilterSidebar from '@/components/storefront/FilterSidebar.jsx';
import CategoryBar from '@/components/storefront/CategoryBar.jsx';
import ProductGrid from '@/components/storefront/ProductGrid.jsx';
import { useProducts } from '@/hooks/useProducts.js';
import { useCategories } from '@/hooks/useCategories.js';
import brand from '@/brand.config.js';

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { categories } = useCategories();
  const [filtersOpen, setFiltersOpen] = useState(false);

  const search = searchParams.get('search') || '';
  const category = searchParams.get('category') || '';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const sort = searchParams.get('sort') || 'newest';
  const page = Number(searchParams.get('page') || 1);

  const queryParams = useMemo(
    () => ({
      search: search || undefined,
      category: category || undefined,
      minPrice: minPrice || undefined,
      maxPrice: maxPrice || undefined,
      sort,
      page,
      limit: 12,
    }),
    [search, category, minPrice, maxPrice, sort, page]
  );

  const { products, total, pages, loading, error, fetchProducts } = useProducts(queryParams);

  useEffect(() => {
    document.title = `${brand.shopName} — Products`;
  }, []);

  const updateParams = (patch) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(patch).forEach(([key, value]) => {
      if (value === '' || value == null) next.delete(key);
      else next.set(key, String(value));
    });
    if (!('page' in patch)) next.delete('page');
    setSearchParams(next);
  };

  return (
    <div className="shell-container py-10 animate-fade-in">
      <StorefrontPageHeader
        eyebrow="Shop"
        title="All products"
        description={`${total} product${total === 1 ? '' : 's'} available`}
        actions={
          <>
            <button
              type="button"
              className="btn-secondary lg:hidden"
              onClick={() => setFiltersOpen(true)}
            >
              <Filter className="h-4 w-4" />
              Filters
            </button>
            <SortControls value={sort} onChange={(value) => updateParams({ sort: value })} />
          </>
        }
      />

      <div className="mt-6">
        <CategoryBar />
      </div>

      <div className="mt-6">
        <SearchBar value={search} onChange={(value) => updateParams({ search: value })} />
      </div>

      <div className="mt-8 flex gap-8">
        <FilterSidebar
          filters={{ category, minPrice, maxPrice }}
          onChange={(f) => updateParams(f)}
          categories={categories.filter((c) => c.slug !== 'uncategorized')}
          isOpen={filtersOpen}
          onClose={() => setFiltersOpen(false)}
        />

        <div className="min-w-0 flex-1">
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
            emptyMessage="No products match your filters."
          />

          {pages > 1 && (
            <div className="mt-8 flex items-center justify-center gap-3">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => updateParams({ page: page - 1 })}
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
                onClick={() => updateParams({ page: page + 1 })}
                className="btn-secondary disabled:opacity-40"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
