import { Link } from 'react-router-dom';
import { Send } from 'lucide-react';
import brand from '@/brand.config.js';

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t border-border bg-white">
      <div className="shell-container py-14">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <Link to="/" className="inline-flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-accent to-accent-dark text-xs font-bold text-white">
                {brand.shopName.slice(0, 2).toUpperCase()}
              </span>
              <span className="font-display text-lg font-bold text-ink">{brand.shopName}</span>
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-ink-muted">{brand.tagline}</p>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-ink-muted">Store</p>
            <ul className="mt-4 space-y-2.5 text-sm font-medium text-ink-muted">
              <li>
                <Link to="/products" className="transition hover:text-accent">
                  All products
                </Link>
              </li>
              <li>
                <Link to="/category/all" className="transition hover:text-accent">
                  Categories
                </Link>
              </li>
              <li>
                <Link to="/cart" className="transition hover:text-accent">
                  Cart
                </Link>
              </li>
              <li>
                <Link to="/admin/login" className="transition hover:text-accent">
                  Store admin login
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-ink-muted">Contact</p>
            {brand.contactLink && (
              <a href={brand.contactLink} target="_blank" rel="noreferrer" className="btn-accent mt-4">
                <Send className="h-4 w-4" />
                Message us
              </a>
            )}
          </div>
        </div>

        <p className="mt-12 border-t border-border pt-6 text-center text-xs text-ink-muted">
          © {year} {brand.shopName}. Powered by ShopSync.
        </p>
      </div>
    </footer>
  );
}
