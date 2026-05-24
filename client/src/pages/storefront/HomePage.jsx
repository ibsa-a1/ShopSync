import { Link } from 'react-router-dom';
import brand from '@/brand.config.js';

export default function HomePage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12">
      <section className="rounded-2xl bg-gradient-to-br from-gray-50 to-gray-100 px-6 py-16 text-center">
        <h1 className="text-3xl font-bold text-gray-900 md:text-5xl">
          Welcome to {brand.shopName}
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-gray-600">{brand.tagline}</p>
        <div className="mt-8">
          <Link
            to="/products"
            className="inline-flex items-center rounded-lg bg-accent px-6 py-3 text-sm font-semibold text-white shadow-sm hover:opacity-90"
          >
            Browse Products
          </Link>
        </div>
      </section>

      <section className="mt-12">
        <h2 className="text-xl font-semibold text-gray-900">Featured Products</h2>
        <p className="mt-2 text-sm text-gray-500">Coming soon in Phase 4.</p>
      </section>
    </div>
  );
}
