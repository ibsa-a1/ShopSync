import { Link } from 'react-router-dom';
import { Minus, Package, Plus, Send, ShoppingBag, Trash2, X } from 'lucide-react';
import { useCart } from '@/hooks/useCart.js';
import { formatPrice } from '@/utils/formatPrice.js';
import { buildContactHref } from '@/utils/inquiry.js';

export default function CartDrawer({ isOpen, onClose }) {
  const { items, removeItem, updateQty, total } = useCart();
  const contactHref = buildContactHref(items, total);

  return (
    <>
      <div
        className={`fixed inset-0 z-50 bg-black/30 transition-opacity duration-300 ${
          isOpen ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
        onClick={onClose}
        aria-hidden={!isOpen}
      />
      <aside
        className={`fixed inset-y-0 right-0 z-50 flex w-full max-w-sm flex-col bg-white shadow-2xl transition-transform duration-300 ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
        aria-hidden={!isOpen}
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <h2 className="font-display text-lg font-bold text-ink">Your Cart</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-50 hover:text-slate-700"
            aria-label="Close cart"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-accent-light text-accent">
                <ShoppingBag className="h-7 w-7" />
              </div>
              <p className="mt-4 font-bold text-ink">Your cart is empty</p>
              <Link
                to="/products"
                onClick={onClose}
                className="btn-primary mt-4"
              >
                Browse products
              </Link>
            </div>
          ) : (
            <ul className="space-y-4">
              {items.map(({ product, quantity }) => (
                <li
                  key={product._id}
                  className="flex gap-3 rounded-2xl border border-slate-100 p-3"
                >
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-slate-100">
                    {product.images?.[0] ? (
                      <img src={product.images[0]} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <Package className="h-6 w-6 text-slate-300" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-bold text-ink">{product.name}</p>
                    <p className="text-sm font-semibold text-accent">{formatPrice(product.price)}</p>
                    <div className="mt-2 flex items-center gap-2">
                      <div className="flex items-center overflow-hidden rounded-lg border border-slate-200">
                        <button
                          type="button"
                          className="flex h-8 w-8 items-center justify-center hover:bg-slate-50"
                          onClick={() => updateQty(product._id, quantity - 1)}
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-8 text-center text-sm font-bold">{quantity}</span>
                        <button
                          type="button"
                          className="flex h-8 w-8 items-center justify-center hover:bg-slate-50"
                          onClick={() => updateQty(product._id, quantity + 1)}
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(product._id)}
                        className="rounded-lg p-2 text-red-400 hover:bg-red-50 hover:text-red-600"
                        aria-label="Remove item"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-slate-100 px-5 py-4">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-500">Subtotal</span>
              <span className="text-xl font-black text-ink">{formatPrice(total)}</span>
            </div>
            {contactHref && (
              <a
                href={contactHref}
                target="_blank"
                rel="noreferrer"
                className="btn-accent mt-4 w-full"
              >
                <Send className="h-4 w-4" />
                Contact to Buy
              </a>
            )}
            <Link
              to="/cart"
              onClick={onClose}
              className="btn-secondary mt-2 w-full"
            >
              View full cart
            </Link>
          </div>
        )}
      </aside>
    </>
  );
}
