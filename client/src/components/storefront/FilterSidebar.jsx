import { X } from 'lucide-react';

export default function FilterSidebar({ filters, onChange, categories = [], isOpen = false, onClose }) {
  const update = (patch) => onChange?.({ ...filters, ...patch });

  const clearFilters = () => {
    onChange?.({ category: '', minPrice: '', maxPrice: '' });
  };

  const content = (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Category</p>
        <div className="mt-3 space-y-2">
          <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-ink">
            <input
              type="radio"
              name="category-filter"
              checked={!filters.category}
              onChange={() => update({ category: '' })}
              className="accent-accent"
            />
            All categories
          </label>
          {categories.map((cat) => (
            <label
              key={cat._id}
              className="flex cursor-pointer items-center gap-2 text-sm font-medium text-ink"
            >
              <input
                type="radio"
                name="category-filter"
                checked={filters.category === cat.slug}
                onChange={() => update({ category: cat.slug })}
                className="accent-accent"
              />
              {cat.icon && <span>{cat.icon}</span>}
              {cat.name}
            </label>
          ))}
        </div>
      </div>

      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Price range</p>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <input
            type="number"
            min="0"
            placeholder="Min"
            value={filters.minPrice ?? ''}
            onChange={(e) => update({ minPrice: e.target.value })}
            className="input-field"
          />
          <input
            type="number"
            min="0"
            placeholder="Max"
            value={filters.maxPrice ?? ''}
            onChange={(e) => update({ maxPrice: e.target.value })}
            className="input-field"
          />
        </div>
      </div>

      <button type="button" onClick={clearFilters} className="btn-secondary w-full">
        Clear filters
      </button>
    </div>
  );

  return (
    <>
      <aside className="hidden w-64 shrink-0 lg:block">
        <div className="sticky top-24 rounded-2xl border border-border bg-white p-5 shadow-sm">
          <h2 className="font-display text-sm font-bold text-ink">Filters</h2>
          <div className="mt-4">{content}</div>
        </div>
      </aside>

      {isOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-black/30"
            onClick={onClose}
            aria-label="Close filters"
          />
          <div className="absolute bottom-0 left-0 right-0 max-h-[85vh] overflow-y-auto rounded-t-2xl bg-white p-6 shadow-2xl animate-slide-up">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-ink">Filters</h2>
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl p-2 text-slate-400 hover:bg-slate-50"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {content}
          </div>
        </div>
      )}
    </>
  );
}
