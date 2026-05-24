import AdminLayout from '@/components/admin/AdminLayout.jsx';
import { GitCompareArrows } from 'lucide-react';

export default function DuplicatesPage() {
  return (
    <AdminLayout>
      <p className="text-xs font-black uppercase tracking-wide text-accent">Admin route</p>
      <h1 className="mt-2 text-3xl font-black tracking-tight text-slate-950">Duplicates</h1>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
        Duplicate resolver route is mounted and styled. Phase 7 will add the
        side-by-side product comparison and resolution actions.
      </p>

      <div className="mt-6 rounded-lg border border-dashed border-slate-300 bg-white p-10 text-center shadow-sm">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-amber-50 text-amber-600">
          <GitCompareArrows className="h-7 w-7" />
        </div>
        <h2 className="mt-5 text-lg font-black text-slate-950">No duplicate data loaded yet</h2>
        <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-slate-500">
          This state is ready for pending duplicate flags once the admin endpoints
          are connected.
        </p>
      </div>
    </AdminLayout>
  );
}
