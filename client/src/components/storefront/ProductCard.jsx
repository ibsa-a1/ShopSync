import { Link } from 'react-router-dom';
import { Package, ShoppingCart } from 'lucide-react';
import { useCart } from '@/hooks/useCart.js';
import { formatPrice } from '@/utils/formatPrice.js';
import { truncateText } from '@/utils/truncateText.js';
import StatusBadge from '@/components/admin/StatusBadge.jsx';

export default function ProductCard({ product }) {
  const { addItem } = useCart();

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    addItem(product);
  };

  return (
    <Link
      to={`/products/${product._id}`}
      className="group block overflow-hidden rounded-2xl border border-border bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-gradient-to-br from-slate-50 to-slate-100">
        {product.images?.[0] ? (
          <img
            src={product.images[0]}
            alt={product.name}
            className="h-full w-full object-cover transition group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <Package className="h-10 w-10 text-slate-300" />
          </div>
        )}
        {product.status && product.status !== 'live' && (
          <div className="absolute left-3 top-3">
            <StatusBadge status={product.status} />
          </div>
        )}
      </div>
      <div className="p-4">
        {product.category?.name && (
          <span className="text-[10px] font-bold uppercase tracking-wider text-accent">
            {product.category.name}
          </span>
        )}
        <h3 className="font-display mt-1 line-clamp-2 font-bold text-ink">
          {truncateText(product.name, 80)}
        </h3>
        <div className="mt-3 flex items-center justify-between gap-2">
          <span className="text-lg font-bold text-ink">{formatPrice(product.price)}</span>
          <button
            type="button"
            onClick={handleAddToCart}
            className="inline-flex items-center gap-1.5 rounded-xl bg-ink px-3 py-2 text-xs font-bold text-white transition hover:bg-slate-800"
          >
            <ShoppingCart className="h-3.5 w-3.5" />
            Add to cart
          </button>
        </div>
      </div>
    </Link>
  );
}
