import { Link } from 'react-router-dom';
import { ArrowRight, Bot, Layers3, ShieldCheck, Sparkles } from 'lucide-react';
import brand from '@/brand.config.js';

const highlights = [
  {
    icon: Bot,
    title: 'Telegram-first CMS',
    text: 'Products start in the shop channel and flow into the storefront.',
  },
  {
    icon: Layers3,
    title: 'Structured catalog',
    text: 'Categories, product routes, cart state, and admin routes are wired.',
  },
  {
    icon: ShieldCheck,
    title: 'Admin-ready shell',
    text: 'Protected dashboard paths are prepared for the next build phases.',
  },
];

export default function HomePage() {
  return (
    <div>
      <section className="border-b border-slate-200 bg-white">
        <div className="shell-container grid min-h-[560px] items-center gap-10 py-12 lg:grid-cols-[1.05fr_0.95fr] lg:py-20">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-accent/20 bg-accent/10 px-3 py-1 text-xs font-black uppercase tracking-wide text-accent">
              <Sparkles className="h-3.5 w-3.5" />
              Storefront foundation ready
            </div>
            <h1 className="mt-5 max-w-3xl text-4xl font-black tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">
              {brand.shopName} turns Telegram posts into a clean ecommerce front.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg">
              {brand.tagline} The phase-5 client foundation now has routing, layout,
              brand configuration, admin protection, and polished placeholder states.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                to="/products"
                className="inline-flex items-center justify-center gap-2 rounded-md bg-slate-950 px-5 py-3 text-sm font-black text-white shadow-sm transition hover:bg-slate-800"
              >
                Browse catalog shell
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/admin"
                className="inline-flex items-center justify-center rounded-md border border-slate-200 bg-white px-5 py-3 text-sm font-black text-slate-800 shadow-sm transition hover:border-slate-300 hover:bg-slate-50"
              >
                Open admin shell
              </Link>
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-950 p-4 shadow-2xl shadow-slate-200">
            <div className="rounded-md bg-white p-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
                    Live sync preview
                  </p>
                  <p className="mt-1 text-lg font-black text-slate-950">Blue Leather Sneakers</p>
                </div>
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-black text-emerald-700">
                  Live
                </span>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                {['Photo', 'Price', 'Category'].map((label, index) => (
                  <div key={label} className="rounded-md bg-slate-50 p-3">
                    <p className="text-xs font-bold text-slate-400">{label}</p>
                    <p className="mt-2 text-sm font-black text-slate-900">
                      {index === 0 ? 'Synced' : index === 1 ? '$49.99' : 'Footwear'}
                    </p>
                  </div>
                ))}
              </div>
              <div className="mt-4 rounded-md border border-dashed border-slate-200 p-4">
                <p className="text-sm font-bold text-slate-700">Next phase</p>
                <p className="mt-1 text-sm leading-6 text-slate-500">
                  Phase 6 will replace this preview with real storefront product
                  cards, category browsing, filters, and detail views.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="shell-container py-12">
        <div className="grid gap-4 md:grid-cols-3">
          {highlights.map((item) => (
            <article key={item.title} className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex h-10 w-10 items-center justify-center rounded-md bg-accent/10 text-accent">
                <item.icon className="h-5 w-5" />
              </div>
              <h2 className="mt-4 text-base font-black text-slate-950">{item.title}</h2>
              <p className="mt-2 text-sm leading-6 text-slate-500">{item.text}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
