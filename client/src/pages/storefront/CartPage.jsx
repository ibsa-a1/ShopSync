import { useContext } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShoppingBag, Trash2 } from 'lucide-react';
import { CartContext } from '@/context/cart.context.js';
import { formatPrice } from '@/utils/formatPrice.js';
import brand from '@/brand.config.js';

export default function CartPage() {
  const { items, removeItem, updateQty, total } = useContext(CartContext);

  return (
    <div className="shell-container py-10">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-black uppercase tracking-wide text-accent">Inquiry cart</p>
          <h1 className="mt-2 text-3xl font-black tracking-tight text-slate-950">Cart</h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">
            Cart state is wired for the storefront. Phase 6 will add cart actions
            directly from real product cards.
          </p>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="mt-8 rounded-lg border border-dashed border-slate-300 bg-white p-10 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-accent/10 text-accent">
            <ShoppingBag className="h-7 w-7" />
          </div>
          <p className="mt-5 text-lg font-black text-slate-950">Your cart is empty</p>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
            Products will be added from the Phase 6 catalog cards. The cart shell is
            ready for quantity updates and contact-to-buy flow.
          </p>
          <Link
            to="/products"
            className="mt-6 inline-flex items-center gap-2 rounded-md bg-slate-950 px-4 py-2 text-sm font-black text-white transition hover:bg-slate-800"
          >
            Browse products
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_360px]">
          <div className="space-y-3">
            {items.map(({ product, quantity }) => (
              <div
                key={product._id}
                className="grid gap-4 rounded-lg border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-[72px_1fr_auto]"
              >
                <div className="h-18 w-18 rounded-md bg-slate-100" />
                <div>
                  <p className="font-black text-slate-950">{product.name || 'Untitled Product'}</p>
                  <p className="mt-1 text-sm font-semibold text-slate-500">{formatPrice(product.price)}</p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center overflow-hidden rounded-md border border-slate-200">
                    <button
                      type="button"
                      className="h-9 w-9 text-slate-600 transition hover:bg-slate-50"
                      onClick={() => updateQty(product._id, quantity - 1)}
                    >
                      -
                    </button>
                    <span className="w-9 text-center text-sm font-black">{quantity}</span>
                    <button
                      type="button"
                      className="h-9 w-9 text-slate-600 transition hover:bg-slate-50"
                      onClick={() => updateQty(product._id, quantity + 1)}
                    >
                      +
                    </button>
                  </div>
                  <button
                    type="button"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-md text-red-500 transition hover:bg-red-50"
                    onClick={() => removeItem(product._id)}
                    aria-label="Remove item"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
          <aside className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-lg font-black text-slate-950">Inquiry summary</p>
            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
              <span className="font-bold text-slate-600">Total</span>
              <span className="text-xl font-black text-slate-950">{formatPrice(total)}</span>
            </div>
            <a
              href={brand.contactLink}
              target="_blank"
              rel="noreferrer"
              className="mt-5 inline-flex w-full justify-center rounded-md bg-accent px-4 py-3 text-sm font-black text-white transition hover:opacity-90"
            >
              Contact to buy
            </a>
          </aside>
        </div>
      )}
    </div>
  );
}
