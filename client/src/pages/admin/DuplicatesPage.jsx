import AdminPageHeader from '@/components/admin/AdminPageHeader.jsx';
import { GitCompareArrows } from 'lucide-react';

export default function DuplicatesPage() {
  return (
    <>
      <AdminPageHeader
        eyebrow="Moderation"
        title="Duplicates"
        description="Duplicate resolver route is mounted. Phase 7 adds side-by-side comparison and resolution actions via /api/admin/duplicates."
      />

      <div className="mt-6 rounded-2xl border border-dashed border-slate-300/80 bg-white p-10 text-center shadow-sm">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
          <GitCompareArrows className="h-7 w-7" />
        </div>
        <h2 className="mt-5 text-lg font-black text-slate-950">No duplicate flags loaded</h2>
        <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-slate-500">
          Pending duplicate pairs will appear here once the admin API is connected.
        </p>
      </div>
    </>
  );
}
