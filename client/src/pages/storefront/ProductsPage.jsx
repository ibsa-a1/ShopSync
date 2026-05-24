import { Filter, Search, SlidersHorizontal, Package } from 'lucide-react';
import StorefrontPageHeader from '@/components/common/StorefrontPageHeader.jsx';

export default function ProductsPage() {
  return (
    <div className="shell-container py-10 animate-fade-in">
      <StorefrontPageHeader
        eyebrow="Shop"
        title="All products"
        description="Browse everything synced from your Telegram channel. Filters and live data arrive in the next phase."
        actions={
          <>
            <button type="button" className="btn-secondary">
              <Filter className="h-4 w-4" />
              Filters
            </button>
            <button type="button" className="btn-secondary">
              <SlidersHorizontal className="h-4 w-4" />
              Sort
            </button>
          </>
        }
      />

      <div className="mt-8 rounded-2xl border border-border bg-white p-2 shadow-sm">
        <div className="flex items-center gap-3 rounded-xl bg-slate-50 px-4 py-3">
          <Search className="h-5 w-5 shrink-0 text-slate-400" />
          <input
            type="search"
            placeholder="Search by name, tag, or description…"
            className="flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-slate-400"
            readOnly
          />
        </div>
      </div>

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <article key={n} className="card-surface overflow-hidden">
            <div className="flex aspect-[4/3] items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
              <Package className="h-10 w-10 text-slate-300" />
            </div>
            <div className="space-y-2 p-4">
              <div className="h-3 w-16 skeleton" />
              <div className="h-5 w-4/5 skeleton" />
              <div className="flex justify-between pt-2">
                <div className="h-5 w-14 skeleton" />
                <div className="h-9 w-24 skeleton rounded-xl" />
              </div>
            </div>
          </article>
        ))}
      </div>

      <div className="mt-10 rounded-2xl border border-dashed border-border bg-white/80 p-10 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-accent-light text-accent">
          <Package className="h-7 w-7" />
        </div>
        <h2 className="font-display mt-4 text-lg font-bold text-ink">Products will appear here</h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-ink-muted">
          Once <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">/api/products</code> is
          connected, this grid fills with real cards, images, and prices.
        </p>
      </div>
    </div>
  );
}
