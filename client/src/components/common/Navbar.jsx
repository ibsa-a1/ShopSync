import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useContext, useState } from 'react';
import { LayoutDashboard, Menu, Search, ShoppingCart, X } from 'lucide-react';
import brand from '@/brand.config.js';
import { CartContext } from '@/context/cart.context.js';

const navItems = [
  { to: '/', label: 'Home' },
  { to: '/products', label: 'Products' },
  { to: '/category/uncategorized', label: 'Categories' },
];

function BrandMark() {
  const initials = brand.shopName
    .split(' ')
    .map((word) => word[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <span className="flex h-10 w-10 items-center justify-center rounded-md bg-accent text-sm font-black text-white shadow-sm">
      {brand.logoUrl ? (
        <img src={brand.logoUrl} alt="" className="h-full w-full rounded-md object-cover" />
      ) : (
        initials
      )}
    </span>
  );
}

export default function Navbar() {
  const navigate = useNavigate();
  const { items } = useContext(CartContext);
  const [menuOpen, setMenuOpen] = useState(false);
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl">
      <div className="shell-container flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center gap-3">
          <BrandMark />
          <span>
            <span className="block text-base font-black tracking-tight text-slate-950">
              {brand.shopName}
            </span>
            <span className="hidden text-xs font-medium text-slate-500 sm:block">
              Telegram-powered store
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `rounded-md px-3 py-2 text-sm font-semibold transition ${
                  isActive
                    ? 'bg-slate-100 text-slate-950'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-950'
                }`
              }
              end={item.to === '/'}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <button
            type="button"
            onClick={() => navigate('/products')}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-slate-200 text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-950"
            aria-label="Search products"
          >
            <Search className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => navigate('/admin')}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-slate-200 text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-950"
            aria-label="Admin dashboard"
          >
            <LayoutDashboard className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => navigate('/cart')}
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-md bg-slate-950 text-white shadow-sm transition hover:bg-slate-800"
            aria-label="Cart"
          >
            <ShoppingCart className="h-5 w-5" />
            {itemCount > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-xs font-bold text-white ring-2 ring-white">
                {itemCount}
              </span>
            )}
          </button>
        </div>

        <button
          type="button"
          className="rounded-md border border-slate-200 p-2 text-slate-700 md:hidden"
          onClick={() => setMenuOpen((v) => !v)}
          aria-label="Toggle menu"
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {menuOpen && (
        <div className="border-t border-slate-100 bg-white px-4 py-4 shadow-lg md:hidden">
          <div className="flex flex-col gap-2">
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="rounded-md px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                onClick={() => setMenuOpen(false)}
              >
                {item.label}
              </Link>
            ))}
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                navigate('/admin');
              }}
              className="flex items-center gap-2 rounded-md px-3 py-2 text-left text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              <LayoutDashboard className="h-4 w-4" />
              Admin
            </button>
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                navigate('/cart');
              }}
              className="flex items-center gap-2 rounded-md px-3 py-2 text-left text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              <ShoppingCart className="h-4 w-4" />
              Cart ({itemCount})
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
