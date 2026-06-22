import { Edit3, ExternalLink, Package, Trash2 } from 'lucide-react';
import StatusBadge from '@/components/admin/StatusBadge.jsx';
import { formatPrice } from '@/utils/formatPrice.js';
import { REVIEW_REASON_LABELS } from '@/utils/constants.js';

export default function ProductsTable({
  products = [],
  loading = false,
  onEdit,
  onDelete,
}) {
  if (loading) {
    return (
      <div className="space-y-3 p-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-14 skeleton rounded-xl" />
        ))}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="p-10 text-center text-sm font-semibold text-slate-500">
        No products found
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[860px] text-left text-sm">
        <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-400">
          <tr>
            <th className="px-4 py-3">Product</th>
            <th className="px-4 py-3">Category</th>
            <th className="px-4 py-3">Price</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3">Review</th>
            <th className="px-4 py-3">Source</th>
            <th className="px-4 py-3">Telegram</th>
            <th className="px-4 py-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {products.map((product) => (
            <tr key={product._id} className="transition hover:bg-slate-50/80">
              <td className="px-4 py-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-slate-100">
                    {product.images?.[0] ? (
                      <img src={product.images[0]} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <Package className="h-4 w-4 text-slate-400" />
                    )}
                  </div>
                  <span className="font-bold text-slate-900">{product.name}</span>
                </div>
              </td>
              <td className="px-4 py-4 font-semibold text-slate-500">
                {product.category?.name || '—'}
              </td>
              <td className="px-4 py-4 font-black text-slate-900">
                {formatPrice(product.price)}
              </td>
              <td className="px-4 py-4">
                <StatusBadge status={product.status} />
              </td>
              <td className="px-4 py-4 text-xs font-semibold text-slate-500">
                {REVIEW_REASON_LABELS[product.review_reason] || '—'}
              </td>
              <td className="px-4 py-4 text-xs font-bold uppercase tracking-wide text-slate-400">
                {product.source || 'telegram'}
              </td>
              <td className="px-4 py-4">
                {product.telegram_post_url ? (
                  <a
                    href={product.telegram_post_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:bg-slate-50"
                    aria-label="View Telegram source"
                  >
                    <ExternalLink className="h-4 w-4" />
                  </a>
                ) : (
                  <span className="text-slate-300">—</span>
                )}
              </td>
              <td className="px-4 py-4">
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => onEdit?.(product)}
                    className="rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:bg-slate-50"
                    aria-label="Edit product"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete?.(product._id)}
                    className="rounded-lg border border-red-200 p-2 text-red-500 transition hover:bg-red-50"
                    aria-label="Delete product"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
