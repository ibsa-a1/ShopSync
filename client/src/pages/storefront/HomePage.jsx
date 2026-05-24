import { Link } from 'react-router-dom';
import { ArrowRight, Bot, Layers3, ShieldCheck, Sparkles, Zap, Globe, TrendingUp } from 'lucide-react';
import brand from '@/brand.config.js';

const highlights = [
  {
    icon: Bot,
    title: 'Telegram-First CMS',
    text: 'Post products in your Telegram channel — they appear here instantly.',
    gradient: 'from-sky-500 to-blue-600',
    bg: 'bg-sky-50',
  },
  {
    icon: Layers3,
    title: 'Smart Catalog',
    text: 'Auto-categorized products with search, filters, and live updates.',
    gradient: 'from-violet-500 to-purple-600',
    bg: 'bg-violet-50',
  },
  {
    icon: ShieldCheck,
    title: 'Admin Dashboard',
    text: 'Full control panel — manage products, duplicates, categories & sync logs.',
    gradient: 'from-emerald-500 to-green-600',
    bg: 'bg-emerald-50',
  },
];

const stats = [
  { label: 'Sync Speed', value: '<1s', icon: Zap },
  { label: 'Multi-Client', value: 'Ready', icon: Globe },
  { label: 'Uptime', value: '99.9%', icon: TrendingUp },
];

export default function HomePage() {
  return (
    <div className="animate-fade-in">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-slate-200/50 bg-white">
        {/* Background decoration */}
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -right-40 -top-40 h-[500px] w-[500px] rounded-full bg-accent/[0.04] blur-3xl" />
          <div className="absolute -left-20 bottom-0 h-[300px] w-[300px] rounded-full bg-accent/[0.03] blur-3xl" />
        </div>

        <div className="shell-container relative grid min-h-[600px] items-center gap-12 py-16 lg:grid-cols-[1.1fr_0.9fr] lg:py-24">
          <div className="animate-slide-up">
            <div className="inline-flex items-center gap-2 rounded-full border border-accent/20 bg-accent/[0.08] px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-accent">
              <Sparkles className="h-3.5 w-3.5" />
              Telegram → Storefront
            </div>
            <h1 className="font-display mt-6 max-w-2xl text-4xl font-black leading-[1.1] tracking-tight text-slate-950 sm:text-5xl lg:text-[3.5rem]">
              Your Telegram channel is now a{' '}
              <span className="gradient-text">premium storefront</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-500 sm:text-lg">
              {brand.tagline} Post a product photo with a caption — ShopSync does the rest.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                to="/products"
                className="group inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-slate-900 to-slate-800 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-slate-900/20 transition-all duration-200 hover:shadow-xl hover:shadow-slate-900/30"
              >
                Browse Products
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <Link
                to="/admin"
                className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-6 py-3.5 text-sm font-bold text-slate-800 shadow-sm transition-all duration-200 hover:border-slate-300 hover:bg-slate-50 hover:shadow"
              >
                Open Admin Panel
              </Link>
            </div>

            {/* Mini stats row */}
            <div className="mt-10 flex flex-wrap gap-6">
              {stats.map((stat) => (
                <div key={stat.label} className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100">
                    <stat.icon className="h-4 w-4 text-slate-500" />
                  </div>
                  <div>
                    <p className="text-sm font-black text-slate-950">{stat.value}</p>
                    <p className="text-[11px] font-semibold text-slate-400">{stat.label}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Preview card */}
          <div className="animate-slide-in-right">
            <div className="rounded-2xl border border-slate-200/60 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-5 shadow-2xl shadow-slate-300/30">
              <div className="overflow-hidden rounded-xl bg-white p-5">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                      Live sync preview
                    </p>
                    <p className="mt-1 text-lg font-black text-slate-950">Blue Leather Sneakers</p>
                  </div>
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-black text-emerald-600">
                    ● Live
                  </span>
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  {[
                    { label: 'Photo', value: '✓ Synced' },
                    { label: 'Price', value: '$49.99' },
                    { label: 'Category', value: 'Footwear' },
                  ].map((item) => (
                    <div key={item.label} className="rounded-xl bg-slate-50 p-3">
                      <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                        {item.label}
                      </p>
                      <p className="mt-2 text-sm font-black text-slate-900">{item.value}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-4 flex items-center gap-3 rounded-xl border border-dashed border-slate-200 bg-slate-50/50 p-4">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent/10">
                    <Bot className="h-4 w-4 text-accent" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-700">Bot notification sent</p>
                    <p className="text-[11px] text-slate-500">✓ Admin notified via Telegram DM</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="shell-container py-16">
        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-accent">How it works</p>
          <h2 className="font-display mt-3 text-3xl font-black tracking-tight text-slate-950">
            Everything syncs automatically
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-500">
            From Telegram post to storefront listing — no manual input, no duplicate work.
          </p>
        </div>
        <div className="mt-10 grid gap-5 stagger-children md:grid-cols-3">
          {highlights.map((item) => (
            <article
              key={item.title}
              className="group animate-slide-up overflow-hidden rounded-2xl border border-slate-200/60 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-slate-200/50"
            >
              <div className={`inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${item.gradient} text-white shadow-sm`}>
                <item.icon className="h-5 w-5" />
              </div>
              <h3 className="font-display mt-5 text-lg font-black text-slate-950">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-500">{item.text}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
