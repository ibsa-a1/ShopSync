import { Filter, Search, SlidersHorizontal } from 'lucide-react';

export default function ProductsPage() {
  return (
    <div className="shell-container py-10">
      <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-black uppercase tracking-wide text-accent">Catalog route</p>
          <h1 className="mt-2 text-3xl font-black tracking-tight text-slate-950">Products</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
            The products route is wired and styled. Phase 6 will connect this shell to
            product cards, search, filtering, sorting, and API-backed catalog data.
          </p>
        </div>
        <div className="flex gap-2">
          <button className="inline-flex items-center gap-2 rounded-md border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-700 shadow-sm">
            <Filter className="h-4 w-4" />
            Filters
          </button>
          <button className="inline-flex items-center gap-2 rounded-md border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-700 shadow-sm">
            <SlidersHorizontal className="h-4 w-4" />
            Sort
          </button>
        </div>
      </div>

      <div className="mt-8 rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex items-center gap-3 rounded-md border border-slate-200 px-3 py-2 text-slate-400">
          <Search className="h-4 w-4" />
          <span className="text-sm font-medium">Search bar placeholder for Phase 6</span>
        </div>
      </div>

      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map((item) => (
          <div key={item} className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
            <div className="aspect-[4/3] bg-gradient-to-br from-slate-100 to-slate-200" />
            <div className="p-4">
              <div className="h-3 w-24 rounded-full bg-slate-200" />
              <div className="mt-3 h-5 w-3/4 rounded-full bg-slate-100" />
              <div className="mt-4 flex items-center justify-between">
                <div className="h-4 w-16 rounded-full bg-slate-200" />
                <div className="h-7 w-20 rounded-md bg-accent/10" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
