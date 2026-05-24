import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bot,
  Layers3,
  ShieldCheck,
  Sparkles,
  Zap,
  TrendingUp,
  ShoppingBag,
  Star,
} from 'lucide-react';
import brand from '@/brand.config.js';

const categories = ['Footwear', 'Electronics', 'Clothing', 'Accessories', 'Home'];

const features = [
  {
    icon: Bot,
    title: 'Telegram as CMS',
    text: 'Post a photo + caption in your channel — products go live on the web instantly.',
    color: 'from-sky-400 to-blue-600',
  },
  {
    icon: Layers3,
    title: 'Smart catalog',
    text: 'Auto-categories, search, filters, and sort — built for mobile shoppers.',
    color: 'from-violet-400 to-purple-600',
  },
  {
    icon: ShieldCheck,
    title: 'Admin control',
    text: 'Resolve duplicates, edit listings, and watch sync logs from one dashboard.',
    color: 'from-emerald-400 to-teal-600',
  },
];

const mockProducts = [
  { name: 'Blue Leather Sneakers', price: '$49.99', cat: 'Footwear', badge: 'New' },
  { name: 'Wireless Earbuds', price: '$89.00', cat: 'Electronics', badge: 'Hot' },
  { name: 'Cotton Hoodie', price: '$35.50', cat: 'Clothing', badge: null },
];

export default function HomePage() {
  return (
    <div className="animate-fade-in pb-16">
      {/* Hero */}
      <section className="relative overflow-hidden pt-4 pb-20 lg:pb-28">
        <div className="pointer-events-none absolute -left-32 top-0 h-96 w-96 rounded-full bg-accent/20 blur-3xl" />
        <div className="pointer-events-none absolute -right-24 top-24 h-80 w-80 rounded-full bg-accent/10 blur-3xl" />

        <div className="shell-container relative grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div className="animate-slide-up">
            <span className="chip chip-active mb-6">
              <Sparkles className="h-3.5 w-3.5" />
              Telegram → Storefront
            </span>
            <h1 className="font-display text-4xl font-bold leading-[1.08] tracking-tight text-ink sm:text-5xl lg:text-[3.25rem]">
              Sell from Telegram.{' '}
              <span className="gradient-text">Look like a premium brand.</span>
            </h1>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-ink-muted">
              {brand.tagline} ShopSync turns your channel into a beautiful shop — no duplicate
              data entry, no clunky CMS.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/products" className="btn-primary">
                Start shopping
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/admin" className="btn-secondary">
                Admin panel
              </Link>
            </div>
            <div className="mt-10 flex flex-wrap gap-8 border-t border-border pt-8">
              {[
                { icon: Zap, label: 'Sync', value: '< 1s' },
                { icon: TrendingUp, label: 'Uptime', value: '99.9%' },
                { icon: ShoppingBag, label: 'Setup', value: '40 min' },
              ].map((s) => (
                <div key={s.label} className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white shadow-sm ring-1 ring-border">
                    <s.icon className="h-4 w-4 text-accent" />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-ink">{s.value}</p>
                    <p className="text-xs text-ink-muted">{s.label}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Hero product stack — Stitch-style elevated cards */}
          <div className="relative mx-auto w-full max-w-md animate-slide-up lg:max-w-none">
            <div className="absolute -inset-4 rounded-[2rem] mesh-blob opacity-60 blur-2xl" />
            <div className="relative space-y-4">
              {mockProducts.map((p, i) => (
                <article
                  key={p.name}
                  className="card-surface flex items-center gap-4 p-4"
                  style={{ marginLeft: i * 12, opacity: 1 - i * 0.08 }}
                >
                  <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-slate-100 to-slate-50">
                    <ShoppingBag className="h-8 w-8 text-slate-300" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-accent">
                        {p.cat}
                      </span>
                      {p.badge && (
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-700">
                          {p.badge}
                        </span>
                      )}
                    </div>
                    <p className="truncate font-display font-bold text-ink">{p.name}</p>
                    <div className="mt-1 flex items-center gap-2">
                      <p className="text-lg font-bold text-ink">{p.price}</p>
                      <div className="flex gap-0.5">
                        {[1, 2, 3, 4, 5].map((n) => (
                          <Star key={n} className="h-3 w-3 fill-amber-400 text-amber-400" />
                        ))}
                      </div>
                    </div>
                  </div>
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  </span>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Category chips */}
      <section className="shell-container">
        <p className="section-eyebrow mb-4">Browse</p>
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin">
          <Link to="/products" className="chip chip-active shrink-0">
            All products
          </Link>
          {categories.map((cat) => (
            <Link
              key={cat}
              to={`/category/${cat.toLowerCase()}`}
              className="chip shrink-0"
            >
              {cat}
            </Link>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="shell-container mt-20">
        <div className="text-center">
          <p className="section-eyebrow">Why ShopSync</p>
          <h2 className="font-display mt-3 text-3xl font-bold tracking-tight text-ink">
            Built for Telegram-first sellers
          </h2>
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {features.map((f) => (
            <article key={f.title} className="card-surface p-6">
              <div
                className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${f.color} text-white shadow-lg`}
              >
                <f.icon className="h-5 w-5" />
              </div>
              <h3 className="font-display mt-5 text-lg font-bold text-ink">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">{f.text}</p>
            </article>
          ))}
        </div>
      </section>

      {/* CTA band */}
      <section className="shell-container mt-20">
        <div className="overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-ink via-slate-900 to-accent-dark p-8 text-center text-white shadow-2xl sm:p-12">
          <h2 className="font-display text-2xl font-bold sm:text-3xl">Ready to open your storefront?</h2>
          <p className="mx-auto mt-3 max-w-md text-sm text-slate-300">
            Browse the catalog or sign in to manage products synced from your channel.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              to="/products"
              className="inline-flex items-center gap-2 rounded-2xl bg-white px-6 py-3 text-sm font-bold text-ink shadow-lg transition hover:bg-slate-50"
            >
              View products
            </Link>
            {brand.contactLink && (
              <a
                href={brand.contactLink}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-2xl border border-white/25 px-6 py-3 text-sm font-bold text-white transition hover:bg-white/10"
              >
                Contact on Telegram
              </a>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
