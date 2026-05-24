import AdminLayout from '@/components/admin/AdminLayout.jsx';
import { Plus, Tags } from 'lucide-react';

export default function CategoriesPage() {
  return (
    <AdminLayout>
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-black uppercase tracking-wide text-accent">Admin route</p>
          <h1 className="mt-2 text-3xl font-black tracking-tight text-slate-950">Categories</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
            Categories route is ready and the public categories endpoint already
            exists. Phase 7 will add CRUD forms and keyword chips.
          </p>
        </div>
        <button className="inline-flex items-center justify-center gap-2 rounded-md bg-slate-950 px-4 py-2 text-sm font-black text-white">
          <Plus className="h-4 w-4" />
          Add category
        </button>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {['Footwear', 'Electronics', 'Uncategorized'].map((name) => (
          <article key={name} className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-accent/10 text-accent">
              <Tags className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-lg font-black text-slate-950">{name}</h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Keyword editor and category form surface prepared for the next phase.
            </p>
          </article>
        ))}
      </div>
    </AdminLayout>
  );
}
