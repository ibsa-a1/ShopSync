import { useParams } from 'react-router-dom';
import { Link } from 'react-router-dom';

export default function ProductDetailPage() {
  const { id } = useParams();
  return (
    <div className="shell-container py-10">
      <div className="grid gap-8 rounded-lg border border-slate-200 bg-white p-5 shadow-sm lg:grid-cols-[0.9fr_1.1fr]">
        <div>
          <div className="aspect-square rounded-lg bg-gradient-to-br from-slate-100 to-slate-200" />
          <div className="mt-3 grid grid-cols-4 gap-3">
            {[1, 2, 3, 4].map((item) => (
              <div key={item} className="aspect-square rounded-md bg-slate-100" />
            ))}
          </div>
        </div>

        <div className="flex flex-col justify-center">
          <p className="text-xs font-black uppercase tracking-wide text-accent">Product detail route</p>
          <h1 className="mt-2 text-3xl font-black tracking-tight text-slate-950">
            Product detail foundation
          </h1>
          <p className="mt-3 text-sm font-semibold text-slate-400">Route parameter: {id}</p>
          <p className="mt-4 max-w-xl text-sm leading-6 text-slate-500">
            Phase 6 will connect this page to the product API, image gallery, cart
            action, category badge, tags, and contact-to-buy CTA.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link
              to="/products"
              className="inline-flex justify-center rounded-md bg-slate-950 px-4 py-2 text-sm font-black text-white transition hover:bg-slate-800"
            >
              Back to catalog
            </Link>
            <Link
              to="/cart"
              className="inline-flex justify-center rounded-md border border-slate-200 px-4 py-2 text-sm font-black text-slate-700 transition hover:bg-slate-50"
            >
              View cart shell
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
