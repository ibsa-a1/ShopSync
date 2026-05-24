import brand from '@/brand.config.js';

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="shell-container py-10">
        <div className="grid gap-8 md:grid-cols-[1.5fr_1fr_1fr]">
          <div>
            <p className="text-base font-black text-slate-950">{brand.shopName}</p>
            <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">{brand.tagline}</p>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-slate-400">Storefront</p>
            <div className="mt-3 flex flex-col gap-2 text-sm font-medium text-slate-600">
              <a href="/products" className="hover:text-accent">
                Products
              </a>
              <a href="/category/uncategorized" className="hover:text-accent">
                Categories
              </a>
              <a href="/cart" className="hover:text-accent">
                Cart
              </a>
            </div>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-slate-400">Contact</p>
            {brand.contactLink && (
              <a
                href={brand.contactLink}
                target="_blank"
                rel="noreferrer"
                className="mt-3 inline-flex rounded-md bg-slate-950 px-4 py-2 text-sm font-bold text-white transition hover:bg-slate-800"
              >
                Message shop
              </a>
            )}
          </div>
        </div>
        <div className="mt-8 border-t border-slate-100 pt-5 text-xs font-medium text-slate-400">
          &copy; {year} {brand.shopName}. Built for Telegram-powered ecommerce.
        </div>
      </div>
    </footer>
  );
}
