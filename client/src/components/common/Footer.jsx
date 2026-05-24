import { Link } from 'react-router-dom';
import { Send, Heart } from 'lucide-react';
import brand from '@/brand.config.js';

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-slate-200/60 bg-gradient-to-b from-white to-slate-50/80">
      <div className="shell-container py-12">
        <div className="grid gap-10 md:grid-cols-[1.5fr_1fr_1fr]">
          {/* Brand */}
          <div>
            <Link to="/" className="group inline-flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-accent to-[#1B6B8A] text-xs font-black text-white shadow-sm">
                {brand.shopName.slice(0, 2).toUpperCase()}
              </span>
              <span className="text-base font-black text-slate-950">{brand.shopName}</span>
            </Link>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-slate-500">
              {brand.tagline}
            </p>
          </div>

          {/* Navigation */}
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-slate-400">
              Storefront
            </p>
            <div className="mt-4 flex flex-col gap-2.5 text-sm font-medium text-slate-600">
              <Link to="/products" className="transition-colors hover:text-accent">
                Products
              </Link>
              <Link to="/category/all" className="transition-colors hover:text-accent">
                Categories
              </Link>
              <Link to="/cart" className="transition-colors hover:text-accent">
                Cart
              </Link>
            </div>
          </div>

          {/* Contact */}
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-slate-400">
              Get in touch
            </p>
            {brand.contactLink && (
              <a
                href={brand.contactLink}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-flex items-center gap-2.5 rounded-xl bg-gradient-to-r from-slate-900 to-slate-800 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-slate-900/10 transition-all duration-200 hover:shadow-lg hover:shadow-slate-900/20"
              >
                <Send className="h-4 w-4" />
                Message us
              </a>
            )}
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-100 pt-6 sm:flex-row">
          <p className="text-xs font-medium text-slate-400">
            &copy; {year} {brand.shopName}. All rights reserved.
          </p>
          <p className="flex items-center gap-1 text-xs font-medium text-slate-400">
            Made with <Heart className="h-3 w-3 text-red-400" /> for Telegram commerce
          </p>
        </div>
      </div>
    </footer>
  );
}
