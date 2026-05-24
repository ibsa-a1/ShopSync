import AdminPageHeader from '@/components/admin/AdminPageHeader.jsx';
import { Plus, Tags } from 'lucide-react';

export default function CategoriesPage() {
  return (
    <>
      <AdminPageHeader
        eyebrow="Taxonomy"
        title="Categories"
        description="Categories route is ready. GET /api/categories is available; Phase 7 adds CRUD forms and keyword chips."
        actions={
          <button
            type="button"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-slate-800"
          >
            <Plus className="h-4 w-4" />
            Add category
          </button>
        }
      />

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {['Footwear', 'Electronics', 'Uncategorized'].map((name) => (
          <article
            key={name}
            className="rounded-2xl border border-slate-200/60 bg-white p-5 shadow-sm transition hover:shadow-md"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent/10 text-accent">
              <Tags className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-lg font-black text-slate-950">{name}</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-500">
              Keyword editor and category form surface prepared for Phase 7.
            </p>
          </article>
        ))}
      </div>
    </>
  );
}
