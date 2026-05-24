import { useParams } from 'react-router-dom';
import { Link } from 'react-router-dom';

export default function CategoryPage() {
  const { slug } = useParams();
  const categoryName = slug.replace(/-/g, ' ');

  return (
    <div className="shell-container py-10">
      <div className="rounded-lg border border-slate-200 bg-white p-8 shadow-sm">
        <p className="text-xs font-black uppercase tracking-wide text-accent">Category route</p>
        <h1 className="mt-2 text-3xl font-black capitalize tracking-tight text-slate-950">
          {categoryName}
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-500">
          This category path is ready for Phase 6, where it will fetch and render
          products filtered by category slug.
        </p>
        <Link
          to="/products"
          className="mt-6 inline-flex rounded-md bg-slate-950 px-4 py-2 text-sm font-black text-white transition hover:bg-slate-800"
        >
          Back to products
        </Link>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {['Category header', 'Filtered grid', 'Empty state'].map((item) => (
          <div key={item} className="rounded-lg border border-dashed border-slate-200 bg-white p-5">
            <p className="text-sm font-black text-slate-900">{item}</p>
            <p className="mt-2 text-sm leading-6 text-slate-500">Prepared for storefront phase work.</p>
          </div>
        ))}
      </div>
    </div>
  );
}
