import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Package, Grid3X3 } from 'lucide-react';

export default function CategoryPage() {
  const { slug } = useParams();
  const categoryName =
    slug === 'all' ? 'All categories' : slug.replace(/-/g, ' ');

  return (
    <div className="shell-container py-10 animate-fade-in">
      {/* Breadcrumb */}
      <Link
        to="/products"
        className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        All products
      </Link>

      {/* Category header */}
      <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200/60 bg-gradient-to-r from-white via-white to-accent/[0.03] p-8 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-accent to-accent-dark text-white shadow-md shadow-accent/20">
            <Grid3X3 className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-accent">Category</p>
            <h1 className="font-display mt-1 text-3xl font-black capitalize tracking-tight text-slate-950">
              {categoryName}
            </h1>
          </div>
        </div>
        <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-500">
          Showing all products in the <strong className="text-slate-700">{categoryName}</strong> category.
          Products will be loaded from the API when the backend is connected.
        </p>
      </div>

      {/* Product grid skeleton */}
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 stagger-children">
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="animate-slide-up overflow-hidden rounded-2xl border border-slate-200/60 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
          >
            <div className="relative aspect-[4/3] overflow-hidden bg-gradient-to-br from-slate-100 to-slate-50">
              <div className="absolute inset-0 flex items-center justify-center">
                <Package className="h-8 w-8 text-slate-200" />
              </div>
            </div>
            <div className="p-4">
              <div className="h-3 w-20 skeleton rounded-full" />
              <div className="mt-3 h-5 w-3/4 skeleton rounded-full" />
              <div className="mt-4 flex items-center justify-between">
                <div className="h-4 w-16 skeleton rounded-full" />
                <div className="h-9 w-20 skeleton rounded-xl" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Empty state */}
      <div className="mt-6 rounded-2xl border border-dashed border-slate-300/60 bg-white/60 p-10 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-accent/10">
          <Grid3X3 className="h-7 w-7 text-accent" />
        </div>
        <h2 className="mt-5 text-lg font-black text-slate-950">No products in this category yet</h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-500">
          Products will appear here once they are synced and categorized from Telegram.
        </p>
        <Link
          to="/products"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-slate-900 to-slate-800 px-5 py-2.5 text-sm font-bold text-white shadow-md transition-all duration-200 hover:shadow-lg"
        >
          Browse all products
        </Link>
      </div>
    </div>
  );
}
