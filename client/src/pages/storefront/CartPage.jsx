import { useContext } from 'react';
import { Link } from 'react-router-dom';
import { CartContext } from '@/context/cart.context.js';
import { formatPrice } from '@/utils/formatPrice.js';

export default function CartPage() {
  const { items, removeItem, updateQty, total } = useContext(CartContext);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900">Shopping Cart</h1>

      {items.length === 0 ? (
        <div className="mt-8 rounded-xl border border-dashed border-gray-300 p-8 text-center">
          <p className="text-gray-500">Your cart is empty.</p>
          <Link to="/products" className="mt-4 inline-block text-sm font-medium text-accent hover:underline">
            Browse products
          </Link>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {items.map(({ product, quantity }) => (
            <div key={product._id} className="flex items-center gap-4 rounded-lg border border-gray-200 p-4">
              <div className="h-16 w-16 rounded-md bg-gray-100" />
              <div className="flex-1">
                <p className="font-medium text-gray-900">{product.name || 'Untitled Product'}</p>
                <p className="text-sm text-gray-500">{formatPrice(product.price)}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  className="h-8 w-8 rounded border border-gray-200 text-gray-600"
                  onClick={() => updateQty(product._id, quantity - 1)}
                >
                  -
                </button>
                <span className="w-6 text-center text-sm">{quantity}</span>
                <button
                  className="h-8 w-8 rounded border border-gray-200 text-gray-600"
                  onClick={() => updateQty(product._id, quantity + 1)}
                >
                  +
                </button>
              </div>
              <button
                className="text-sm text-red-500 hover:text-red-600"
                onClick={() => removeItem(product._id)}
              >
                Remove
              </button>
            </div>
          ))}
          <div className="flex items-center justify-between rounded-lg bg-gray-50 p-4">
            <span className="font-medium text-gray-900">Total</span>
            <span className="text-lg font-bold text-gray-900">{formatPrice(total)}</span>
          </div>
        </div>
      )}
    </div>
  );
}
