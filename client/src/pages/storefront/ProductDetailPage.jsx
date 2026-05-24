import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, ShoppingCart, Heart, Share2, Package, Tag, Star } from 'lucide-react';

export default function ProductDetailPage() {
  const { id } = useParams();

  return (
    <div className="shell-container py-10 animate-fade-in">
      {/* Breadcrumb */}
      <Link
        to="/products"
        className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to products
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_1fr]">
        {/* Image gallery */}
        <div className="animate-slide-up">
          <div className="relative aspect-square overflow-hidden rounded-2xl bg-gradient-to-br from-slate-100 via-slate-50 to-slate-100 shadow-sm">
            <div className="absolute inset-0 flex items-center justify-center">
              <Package className="h-16 w-16 text-slate-200" />
            </div>
            <button
              type="button"
              className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-xl bg-white/90 text-slate-600 shadow-sm backdrop-blur-sm transition hover:bg-white hover:text-red-500"
              aria-label="Favourite"
            >
              <Heart className="h-5 w-5" />
            </button>
          </div>
          <div className="mt-3 grid grid-cols-4 gap-3">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="aspect-square cursor-pointer overflow-hidden rounded-xl border-2 border-transparent bg-slate-100 transition hover:border-accent/40"
              />
            ))}
          </div>
        </div>

        {/* Product info */}
        <div className="flex flex-col justify-center animate-slide-in-right">
          <div className="inline-flex items-center gap-2 text-accent">
            <Tag className="h-4 w-4" />
            <span className="text-xs font-bold uppercase tracking-widest">Product Detail</span>
          </div>

          <h1 className="font-display mt-3 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
            Product Preview
          </h1>

          <p className="mt-2 text-sm font-semibold text-slate-400">ID: {id}</p>

          {/* Rating placeholder */}
          <div className="mt-4 flex items-center gap-2">
            <div className="flex gap-0.5">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star key={s} className="h-4 w-4 fill-amber-400 text-amber-400" />
              ))}
            </div>
            <span className="text-sm font-semibold text-slate-500">(0 reviews)</span>
          </div>

          {/* Price */}
          <div className="mt-5 flex items-baseline gap-2">
            <span className="text-3xl font-black text-slate-950">$0.00</span>
            <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-600">
              In Stock
            </span>
          </div>

          <p className="mt-5 max-w-lg text-sm leading-relaxed text-slate-500">
            This product detail page will display the full description, image gallery,
            tags, category badge, and contact-to-buy CTA once the API is connected.
          </p>

          {/* Tags skeleton */}
          <div className="mt-5 flex flex-wrap gap-2">
            {['Tag 1', 'Tag 2', 'Tag 3'].map((tag) => (
              <span
                key={tag}
                className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-500"
              >
                {tag}
              </span>
            ))}
          </div>

          {/* Actions */}
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              to="/cart"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-slate-900 to-slate-800 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-slate-900/20 transition-all duration-200 hover:shadow-xl"
            >
              <ShoppingCart className="h-4 w-4" />
              Add to Cart
            </Link>
            <button
              type="button"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-5 py-3.5 text-sm font-bold text-slate-700 transition-all duration-200 hover:border-slate-300 hover:bg-slate-50"
            >
              <Share2 className="h-4 w-4" />
              Share
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
