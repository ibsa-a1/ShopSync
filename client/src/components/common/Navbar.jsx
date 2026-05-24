import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useContext, useState, useEffect } from 'react';
import { LayoutDashboard, Menu, Search, ShoppingCart, X, ChevronRight } from 'lucide-react';
import brand from '@/brand.config.js';
import { CartContext } from '@/context/cart.context.js';

const navItems = [
  { to: '/', label: 'Home' },
  { to: '/products', label: 'Products' },
  { to: '/category/all', label: 'Categories' },
];

function BrandMark() {
  const initials = brand.shopName
    .split(' ')
    .map((word) => word[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <span className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-accent to-[#1B6B8A] text-sm font-black text-white shadow-md shadow-accent/20 transition-transform duration-200 group-hover:scale-105">
      {brand.logoUrl ? (
        <img src={brand.logoUrl} alt="" className="h-full w-full rounded-xl object-cover" />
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
  const [scrolled, setScrolled] = useState(false);
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'border-b border-slate-200/60 bg-white/80 shadow-sm backdrop-blur-xl'
          : 'border-b border-transparent bg-white/60 backdrop-blur-lg'
      }`}
    >
      <div className="shell-container flex h-16 items-center justify-between">
        <Link to="/" className="group flex items-center gap-3">
          <BrandMark />
          <span>
            <span className="block text-base font-black tracking-tight text-slate-950">
              {brand.shopName}
            </span>
            <span className="hidden text-[11px] font-semibold text-slate-400 sm:block">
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
                `relative rounded-lg px-3.5 py-2 text-sm font-semibold transition-all duration-200 ${
                  isActive
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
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
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200/80 text-slate-500 transition-all duration-200 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 hover:shadow-sm focus-ring"
            aria-label="Search products"
          >
            <Search className="h-[18px] w-[18px]" />
          </button>
          <button
            type="button"
            onClick={() => navigate('/admin')}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200/80 text-slate-500 transition-all duration-200 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 hover:shadow-sm focus-ring"
            aria-label="Admin dashboard"
          >
            <LayoutDashboard className="h-[18px] w-[18px]" />
          </button>
          <button
            type="button"
            onClick={() => navigate('/cart')}
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-slate-900 to-slate-800 text-white shadow-md shadow-slate-900/20 transition-all duration-200 hover:shadow-lg hover:shadow-slate-900/30 focus-ring"
            aria-label="Cart"
          >
            <ShoppingCart className="h-[18px] w-[18px]" />
            {itemCount > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-black text-white ring-2 ring-white animate-fade-in">
                {itemCount}
              </span>
            )}
          </button>
        </div>

        <button
          type="button"
          className="rounded-xl border border-slate-200 p-2.5 text-slate-600 transition-all duration-200 hover:bg-slate-50 hover:text-slate-900 md:hidden focus-ring"
          onClick={() => setMenuOpen((v) => !v)}
          aria-label="Toggle menu"
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile menu */}
      <div
        className={`overflow-hidden border-t border-slate-100/80 bg-white transition-all duration-300 ease-in-out md:hidden ${
          menuOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
        }`}
      >
        <div className="px-4 py-4">
          <div className="flex flex-col gap-1">
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="flex items-center justify-between rounded-xl px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                onClick={() => setMenuOpen(false)}
              >
                {item.label}
                <ChevronRight className="h-4 w-4 text-slate-300" />
              </Link>
            ))}
            <div className="my-2 border-t border-slate-100" />
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                navigate('/admin');
              }}
              className="flex items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <LayoutDashboard className="h-4 w-4 text-slate-400" />
              Admin Dashboard
            </button>
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                navigate('/cart');
              }}
              className="flex items-center gap-3 rounded-xl bg-slate-900 px-4 py-3 text-left text-sm font-bold text-white transition hover:bg-slate-800"
            >
              <ShoppingCart className="h-4 w-4" />
              Cart {itemCount > 0 && `(${itemCount})`}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
