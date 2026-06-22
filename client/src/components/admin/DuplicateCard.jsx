import { useState } from 'react';
import { Package } from 'lucide-react';
import { formatPrice } from '@/utils/formatPrice.js';
import StatusBadge from '@/components/admin/StatusBadge.jsx';

function ProductSide({ product, label }) {
  if (!product) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-center text-sm text-slate-500">
        Product unavailable
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4">
      <p className="text-xs font-bold uppercase tracking-wider text-slate-400">{label}</p>
      <div className="mt-3 aspect-square overflow-hidden rounded-xl bg-slate-100">
        {product.images?.[0] ? (
          <img src={product.images[0]} alt="" className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center">
            <Package className="h-8 w-8 text-slate-300" />
          </div>
        )}
      </div>
      <h3 className="mt-3 font-bold text-slate-900">{product.name}</h3>
      <p className="mt-1 font-black text-slate-950">{formatPrice(product.price)}</p>
      {product.category?.name && (
        <span className="mt-2 inline-block text-xs font-bold text-accent">{product.category.name}</span>
      )}
      <div className="mt-2">
        <StatusBadge status={product.status} />
      </div>
    </div>
  );
}

export default function DuplicateCard({ flag, onResolve }) {
  const [loading, setLoading] = useState(false);

  const handleResolve = async (action) => {
    setLoading(true);
    try {
      await onResolve(flag._id, action);
    } finally {
      setLoading(false);
    }
  };

  const similarityPct = Math.round((flag.similarity || 0) * 100);
  const matchLabels = {
    name: 'Name match',
    image: 'Image match',
    both: 'Name + image match',
  };
  const matchLabel = matchLabels[flag.match_type] || flag.match_type;

  return (
    <article className="rounded-2xl border border-slate-200/60 bg-white p-5 shadow-sm">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-bold text-slate-700">
          {similarityPct}% similar · {matchLabel}
        </p>
        <p className="text-xs text-slate-500">
          Merge keeps the existing product and copies missing images/tags from the new one.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <ProductSide product={flag.product_a} label="Existing" />
        <ProductSide product={flag.product_b} label="New / Flagged" />
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          disabled={loading}
          onClick={() => handleResolve('merge')}
          className="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:opacity-50"
        >
          Merge (keep existing)
        </button>
        <button
          type="button"
          disabled={loading}
          onClick={() => handleResolve('keep_both')}
          className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
        >
          Keep Both
        </button>
        <button
          type="button"
          disabled={loading}
          onClick={() => handleResolve('delete')}
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-bold text-red-700 transition hover:bg-red-100 disabled:opacity-50"
        >
          Delete New
        </button>
      </div>
    </article>
  );
}
