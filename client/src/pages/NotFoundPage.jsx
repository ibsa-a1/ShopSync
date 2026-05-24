import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="shell-container flex min-h-[70vh] flex-col items-center justify-center py-12 text-center">
      <p className="text-xs font-black uppercase tracking-[0.3em] text-accent">404</p>
      <h1 className="mt-4 text-4xl font-black tracking-tight text-slate-950">Page not found</h1>
      <p className="mt-3 max-w-md text-sm leading-6 text-slate-500">
        This route is not part of the ShopSync frontend plan yet. Head back to
        the storefront foundation.
      </p>
      <Link
        to="/"
        className="mt-6 inline-flex items-center gap-2 rounded-md bg-slate-950 px-5 py-2.5 text-sm font-black text-white transition hover:bg-slate-800"
      >
        <ArrowLeft className="h-4 w-4" />
        Go back home
      </Link>
    </div>
  );
}
