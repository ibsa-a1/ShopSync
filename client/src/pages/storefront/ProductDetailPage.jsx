import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Send, ShoppingCart, Tag } from 'lucide-react';
import { getProduct } from '@/services/products.api.js';
import { useCart } from '@/hooks/useCart.js';
import { formatPrice } from '@/utils/formatPrice.js';
import ImageGallery from '@/components/storefront/ImageGallery.jsx';
import StatusBadge from '@/components/admin/StatusBadge.jsx';
import { PageLoader } from '@/components/common/Loader.jsx';
import brand from '@/brand.config.js';

export default function ProductDetailPage() {
  const { id } = useParams();
  const { addItem } = useCart();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    getProduct(id)
      .then(({ data }) => {
        if (!cancelled) setProduct(data.data.product);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.response?.data?.message || 'Product not found');
          setProduct(null);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  useEffect(() => {
    if (product?.name) {
      document.title = `${product.name} — ${brand.shopName}`;
    }
  }, [product?.name]);

  if (loading) return <PageLoader />;

  if (error || !product) {
    return (
      <div className="shell-container py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-ink">Product not found</h1>
        <Link to="/products" className="btn-primary mt-6 inline-flex">
          <ArrowLeft className="h-4 w-4" />
          Back to products
        </Link>
      </div>
    );
  }

  return (
    <div className="shell-container py-10 animate-fade-in">
      <Link
        to="/products"
        className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to products
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_1fr]">
        <div className="animate-slide-up">
          <ImageGallery images={product.images} />
        </div>

        <div className="flex flex-col justify-center animate-slide-in-right">
          <div className="flex flex-wrap items-center gap-2">
            {product.category?.name && (
              <span className="inline-flex items-center gap-1 text-accent">
                <Tag className="h-4 w-4" />
                <span className="text-xs font-bold uppercase tracking-widest">
                  {product.category.name}
                </span>
              </span>
            )}
            {product.status && product.status !== 'live' && (
              <StatusBadge status={product.status} />
            )}
          </div>

          <h1 className="font-display mt-3 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
            {product.name}
          </h1>

          <div className="mt-5 flex items-baseline gap-2">
            <span className="text-3xl font-black text-slate-950">
              {formatPrice(product.price)}
            </span>
          </div>

          <p className="mt-5 max-w-lg text-sm leading-relaxed text-slate-500">
            {product.description}
          </p>

          {product.tags?.length > 0 && (
            <div className="mt-5 flex flex-wrap gap-2">
              {product.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-500"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => addItem(product)}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-slate-900 to-slate-800 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-slate-900/20 transition-all duration-200 hover:shadow-xl"
            >
              <ShoppingCart className="h-4 w-4" />
              Add to Cart
            </button>
            {brand.contactLink && (
              <a
                href={brand.contactLink}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-5 py-3.5 text-sm font-bold text-slate-700 transition-all duration-200 hover:border-slate-300 hover:bg-slate-50"
              >
                <Send className="h-4 w-4" />
                Contact to Buy
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
