import { Filter, Search, SlidersHorizontal, Package } from 'lucide-react';

export default function ProductsPage() {
  return (
    <div className="shell-container py-10 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-accent">Catalog</p>
          <h1 className="font-display mt-2 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
            Products
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-500">
            Browse all products synced from Telegram. Search, filter by category, and sort by price or date.
          </p>
        </div>
        <div className="flex gap-2">
          <button className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 shadow-sm transition-all duration-200 hover:border-slate-300 hover:shadow">
            <Filter className="h-4 w-4 text-slate-400" />
            Filters
          </button>
          <button className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 shadow-sm transition-all duration-200 hover:border-slate-300 hover:shadow">
            <SlidersHorizontal className="h-4 w-4 text-slate-400" />
            Sort
          </button>
        </div>
      </div>

      {/* Search bar */}
      <div className="mt-8 overflow-hidden rounded-2xl border border-slate-200/60 bg-white p-1.5 shadow-sm">
        <div className="flex items-center gap-3 rounded-xl bg-slate-50 px-4 py-3 text-slate-400 transition focus-within:bg-slate-100/80">
          <Search className="h-5 w-5 shrink-0 text-slate-300" />
          <input
            type="text"
            placeholder="Search products by name, description, or tag..."
            className="flex-1 bg-transparent text-sm font-medium text-slate-900 outline-none placeholder:text-slate-400"
            readOnly
          />
        </div>
      </div>

      {/* Product grid - skeleton cards */}
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 stagger-children">
        {[1, 2, 3, 4, 5, 6].map((item) => (
          <div
            key={item}
            className="animate-slide-up group overflow-hidden rounded-2xl border border-slate-200/60 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-slate-200/50"
          >
            <div className="relative aspect-[4/3] overflow-hidden bg-gradient-to-br from-slate-100 via-slate-50 to-slate-100">
              <div className="absolute inset-0 flex items-center justify-center">
                <Package className="h-8 w-8 text-slate-200" />
              </div>
            </div>
            <div className="p-4">
              <div className="h-3 w-20 rounded-full skeleton" />
              <div className="mt-3 h-5 w-3/4 rounded-full skeleton" />
              <div className="mt-4 flex items-center justify-between">
                <div className="h-5 w-16 rounded-full skeleton" />
                <div className="h-9 w-24 rounded-xl skeleton" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Empty state hint */}
      <div className="mt-8 rounded-2xl border border-dashed border-slate-300/60 bg-white/60 p-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-accent/10">
          <Package className="h-6 w-6 text-accent" />
        </div>
        <p className="mt-4 text-sm font-bold text-slate-700">Products will appear here</p>
        <p className="mt-1 text-sm text-slate-500">
          Once the API is connected, product cards with images, prices, and categories will populate this grid.
        </p>
      </div>
    </div>
  );
}
