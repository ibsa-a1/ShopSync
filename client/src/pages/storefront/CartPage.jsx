import { useContext } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShoppingBag, Trash2, Package, Send } from 'lucide-react';
import { CartContext } from '@/context/cart.context.js';
import { formatPrice } from '@/utils/formatPrice.js';
import { buildContactHref, buildInquiryMessage } from '@/utils/inquiry.js';

export default function CartPage() {
  const { items, removeItem, updateQty, total } = useContext(CartContext);
  const contactHref = buildContactHref(items, total);
  const inquiryMessage = buildInquiryMessage(items, total);

  return (
    <div className="shell-container py-10 animate-fade-in">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-accent">Inquiry Cart</p>
        <h1 className="font-display mt-2 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
          Your Cart
        </h1>
        <p className="mt-2 max-w-lg text-sm leading-relaxed text-slate-500">
          Review your selected items before contacting us to purchase.
        </p>
      </div>

      {items.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-slate-300/60 bg-white p-12 text-center shadow-sm animate-slide-up">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-accent/10 text-accent">
            <ShoppingBag className="h-8 w-8" />
          </div>
          <h2 className="mt-6 text-xl font-black text-slate-950">Your cart is empty</h2>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-slate-500">
            Browse our products and add items to your cart. When you&apos;re ready, contact us to complete your purchase.
          </p>
          <Link
            to="/products"
            className="group mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-slate-900 to-slate-800 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-slate-900/20 transition-all duration-200 hover:shadow-xl"
          >
            Browse products
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_380px]">
          <div className="space-y-3">
            {items.map(({ product, quantity }) => (
              <div
                key={product._id}
                className="grid gap-4 rounded-2xl border border-slate-200/60 bg-white p-4 shadow-sm transition-all duration-200 hover:shadow sm:grid-cols-[80px_1fr_auto]"
              >
                <div className="flex h-20 w-20 items-center justify-center rounded-xl bg-gradient-to-br from-slate-100 to-slate-50">
                  <Package className="h-6 w-6 text-slate-300" />
                </div>
                <div className="flex flex-col justify-center">
                  <p className="font-bold text-slate-950">{product.name || 'Untitled Product'}</p>
                  <p className="mt-1 text-sm font-semibold text-accent">{formatPrice(product.price)}</p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center overflow-hidden rounded-xl border border-slate-200">
                    <button
                      type="button"
                      className="flex h-10 w-10 items-center justify-center text-slate-600 transition hover:bg-slate-50"
                      onClick={() => updateQty(product._id, quantity - 1)}
                    >
                      −
                    </button>
                    <span className="w-10 text-center text-sm font-black text-slate-900">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      className="flex h-10 w-10 items-center justify-center text-slate-600 transition hover:bg-slate-50"
                      onClick={() => updateQty(product._id, quantity + 1)}
                    >
                      +
                    </button>
                  </div>
                  <button
                    type="button"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-red-400 transition-all duration-200 hover:bg-red-50 hover:text-red-600"
                    onClick={() => removeItem(product._id)}
                    aria-label="Remove item"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Summary sidebar */}
          <aside className="rounded-2xl border border-slate-200/60 bg-white p-6 shadow-sm lg:sticky lg:top-24 lg:self-start">
            <h2 className="text-lg font-black text-slate-950">Order Summary</h2>
            <div className="mt-4 space-y-3 border-t border-slate-100 pt-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500">Subtotal</span>
                <span className="font-bold text-slate-700">{formatPrice(total)}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500">Shipping</span>
                <span className="font-semibold text-slate-400">TBD</span>
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
              <span className="font-bold text-slate-700">Total</span>
              <span className="text-2xl font-black text-slate-950">{formatPrice(total)}</span>
            </div>
            {contactHref && (
              <a
                href={contactHref}
                target="_blank"
                rel="noreferrer"
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-accent to-accent-dark px-4 py-3.5 text-sm font-bold text-white shadow-md shadow-accent/20 transition-all duration-200 hover:shadow-lg hover:shadow-accent/30"
              >
                <Send className="h-4 w-4" />
                Contact to Buy
              </a>
            )}
            <textarea
              readOnly
              value={inquiryMessage}
              className="mt-3 h-28 w-full resize-none rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-500 outline-none"
              aria-label="Inquiry message"
            />
            <p className="mt-3 text-center text-xs text-slate-400">
              Your inquiry message is ready to send or copy.
            </p>
          </aside>
        </div>
      )}
    </div>
  );
}
