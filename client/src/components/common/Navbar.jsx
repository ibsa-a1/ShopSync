import { Link, useNavigate } from 'react-router-dom';
import { useContext } from 'react';
import { ShoppingCart, Menu, X } from 'lucide-react';
import brand from '@/brand.config.js';
import { CartContext } from '@/context/cart.context.js';
import { useState } from 'react';

export default function Navbar() {
  const navigate = useNavigate();
  const { items } = useContext(CartContext);
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-gray-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
        <Link to="/" className="flex items-center gap-2">
          {brand.logoUrl && (
            <img src={brand.logoUrl} alt="" className="h-8 w-8 object-contain" />
          )}
          <span className="text-lg font-semibold text-gray-900">{brand.shopName}</span>
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          <Link to="/" className="text-sm font-medium text-gray-600 hover:text-accent">
            Home
          </Link>
          <Link to="/products" className="text-sm font-medium text-gray-600 hover:text-accent">
            Products
          </Link>
          <button
            onClick={() => navigate('/cart')}
            className="relative rounded-full p-2 text-gray-600 hover:bg-gray-100"
            aria-label="Cart"
          >
            <ShoppingCart className="h-5 w-5" />
            {items.length > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-accent text-xs font-bold text-white">
                {items.length}
              </span>
            )}
          </button>
        </nav>

        <button
          className="rounded-md p-2 text-gray-600 md:hidden"
          onClick={() => setMenuOpen((v) => !v)}
          aria-label="Toggle menu"
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {menuOpen && (
        <div className="border-t border-gray-100 bg-white px-4 py-3 md:hidden">
          <div className="flex flex-col gap-3">
            <Link to="/" className="text-sm font-medium text-gray-600" onClick={() => setMenuOpen(false)}>
              Home
            </Link>
            <Link to="/products" className="text-sm font-medium text-gray-600" onClick={() => setMenuOpen(false)}>
              Products
            </Link>
            <button
              onClick={() => {
                setMenuOpen(false);
                navigate('/cart');
              }}
              className="flex items-center gap-2 text-sm font-medium text-gray-600"
            >
              <ShoppingCart className="h-4 w-4" />
              Cart ({items.length})
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
