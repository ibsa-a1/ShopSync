import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useContext, useState, useEffect, useCallback } from 'react';
import { LayoutDashboard, Menu, Search, ShoppingBag, X } from 'lucide-react';
import brand from '@/brand.config.js';
import { CartContext } from '@/context/cart.context.js';

const navItems = [
  { to: '/', label: 'Home', end: true },
  { to: '/products', label: 'Shop' },
  { to: '/category/all', label: 'Categories' },
];

function BrandMark() {
  const [logoError, setLogoError] = useState(false);
  const onLogoError = useCallback(() => setLogoError(true), []);
  const initials = brand.shopName
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
  const showLogo = brand.logoUrl && !logoError;

  return (
    <span className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-accent to-accent-dark text-sm font-bold text-white shadow-lg shadow-accent/30">
      {showLogo ? (
        <img src={brand.logoUrl} alt="" className="h-full w-full object-cover" onError={onLogoError} />
      ) : (
        initials
      )}
    </span>
  );
}

export default function Navbar({ onCartClick }) {
  const navigate = useNavigate();
  const { items } = useContext(CartContext);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const count = items.reduce((sum, i) => sum + i.quantity, 0);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className={`sticky top-0 z-50 transition-all duration-300 ${scrolled ? 'glass-nav' : 'bg-transparent'}`}>
      <div className="shell-container flex h-[4.25rem] items-center justify-between gap-4">
        <Link to="/" className="flex min-w-0 items-center gap-3">
          <BrandMark />
          <span className="hidden min-w-0 sm:block">
            <span className="block truncate font-display text-lg font-bold tracking-tight text-ink">
              {brand.shopName}
            </span>
            <span className="block truncate text-xs text-ink-muted">{brand.tagline}</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 rounded-full border border-border bg-white/90 p-1 shadow-sm md:flex">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `rounded-full px-4 py-2 text-sm font-semibold transition-all duration-200 ${
                  isActive
                    ? 'bg-ink text-white shadow-sm'
                    : 'text-ink-muted hover:bg-slate-50 hover:text-ink'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => navigate('/products')}
            className="hidden h-11 w-11 items-center justify-center rounded-2xl border border-border bg-white text-ink-muted shadow-sm transition hover:text-ink sm:inline-flex"
            aria-label="Search"
          >
            <Search className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => navigate('/admin/login')}
            className="hidden h-11 w-11 items-center justify-center rounded-2xl border border-border bg-white text-ink-muted shadow-sm transition hover:text-ink md:inline-flex"
            aria-label="Admin login"
          >
            <LayoutDashboard className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => (onCartClick ? onCartClick() : navigate('/cart'))}
            className="relative inline-flex h-11 items-center gap-2 rounded-2xl bg-ink px-4 text-sm font-semibold text-white shadow-lg transition hover:bg-slate-800"
          >
            <ShoppingBag className="h-5 w-5" />
            <span className="hidden sm:inline">Cart</span>
            {count > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-white ring-2 ring-white">
                {count}
              </span>
            )}
          </button>
          <button
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-border bg-white text-ink md:hidden"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Menu"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="border-t border-border bg-white px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-1">
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="rounded-xl px-4 py-3 text-sm font-semibold text-ink hover:bg-slate-50"
                onClick={() => setMenuOpen(false)}
              >
                {item.label}
              </Link>
            ))}
            <Link
              to="/admin/login"
              className="mt-2 flex items-center gap-2 rounded-xl border-t border-border px-4 pt-4 pb-3 text-sm font-semibold text-ink-muted hover:bg-slate-50 hover:text-ink"
              onClick={() => setMenuOpen(false)}
            >
              <LayoutDashboard className="h-4 w-4" />
              Admin Login
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
