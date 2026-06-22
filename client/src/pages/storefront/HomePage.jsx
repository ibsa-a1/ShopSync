import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Send, ShoppingBag, Sparkles } from 'lucide-react';
import brand from '@/brand.config.js';
import { getFeatured } from '@/services/products.api.js';
import { useCategories } from '@/hooks/useCategories.js';
import ProductGrid from '@/components/storefront/ProductGrid.jsx';
import { buildContactHref } from '@/utils/inquiry.js';

export default function HomePage() {
  const { categories, error: categoriesError } = useCategories();
  const [featured, setFeatured] = useState([]);
  const [loadingFeatured, setLoadingFeatured] = useState(true);
  const [featuredError, setFeaturedError] = useState(null);
  const contactHref = buildContactHref();

  useEffect(() => {
    document.title = `${brand.shopName} — Home`;
  }, []);

  useEffect(() => {
    getFeatured()
      .then(({ data }) => setFeatured(data.data.products || []))
      .catch((err) => {
        setFeatured([]);
        setFeaturedError(err.response?.data?.message || 'Could not load products');
      })
      .finally(() => setLoadingFeatured(false));
  }, []);

  const browseCategories = categories.filter((cat) => cat.slug !== 'uncategorized');

  return (
    <div className="animate-fade-in pb-16">
      <section className="relative overflow-hidden pt-4 pb-16 lg:pb-20">
        <div className="pointer-events-none absolute -left-32 top-0 h-96 w-96 rounded-full bg-accent/20 blur-3xl" />
        <div className="pointer-events-none absolute -right-24 top-24 h-80 w-80 rounded-full bg-accent/10 blur-3xl" />

        <div className="shell-container relative">
          <div className="max-w-2xl animate-slide-up">
            <span className="chip chip-active mb-6">
              <Sparkles className="h-3.5 w-3.5" />
              {brand.shopName}
            </span>
            <h1 className="font-display text-4xl font-bold leading-[1.08] tracking-tight text-ink sm:text-5xl">
              Welcome to{' '}
              <span className="gradient-text">{brand.shopName}</span>
            </h1>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-ink-muted">
              {brand.tagline} Browse our latest products and message us when you are ready to buy.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/products" className="btn-primary">
                Shop all products
                <ArrowRight className="h-4 w-4" />
              </Link>
              {contactHref && (
                <a href={contactHref} target="_blank" rel="noreferrer" className="btn-secondary">
                  <Send className="h-4 w-4" />
                  Contact us
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      {browseCategories.length > 0 && (
        <section className="shell-container">
          <p className="section-eyebrow mb-4">Categories</p>
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin">
            <Link to="/products" className="chip chip-active shrink-0">
              All products
            </Link>
            {browseCategories.map((cat) => (
              <Link
                key={cat._id}
                to={`/category/${cat.slug}`}
                className="chip shrink-0"
              >
                {cat.icon && <span>{cat.icon}</span>}
                {cat.name}
              </Link>
            ))}
          </div>
          {categoriesError && (
            <p className="mt-2 text-sm text-red-600">Could not load categories.</p>
          )}
        </section>
      )}

      <section className="shell-container mt-12">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="section-eyebrow">New arrivals</p>
            <h2 className="font-display mt-2 text-2xl font-bold text-ink">Latest products</h2>
          </div>
          <Link to="/products" className="text-sm font-bold text-accent hover:underline">
            View all
          </Link>
        </div>

        {featuredError && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {featuredError}
          </div>
        )}

        <ProductGrid
          products={featured}
          loading={loadingFeatured}
          emptyMessage="No products yet. Check back soon for new arrivals."
        />
      </section>

      <section className="shell-container mt-16">
        <div className="overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-ink via-slate-900 to-accent-dark p-8 text-center text-white shadow-2xl sm:p-12">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10">
            <ShoppingBag className="h-7 w-7" />
          </div>
          <h2 className="font-display mt-6 text-2xl font-bold sm:text-3xl">Ready to order?</h2>
          <p className="mx-auto mt-3 max-w-md text-sm text-slate-300">
            Add items to your cart and send us a message with everything you want to buy.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              to="/products"
              className="inline-flex items-center gap-2 rounded-2xl bg-white px-6 py-3 text-sm font-bold text-ink shadow-lg transition hover:bg-slate-50"
            >
              Browse products
            </Link>
            <Link
              to="/cart"
              className="inline-flex items-center gap-2 rounded-2xl border border-white/25 px-6 py-3 text-sm font-bold text-white transition hover:bg-white/10"
            >
              View cart
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
