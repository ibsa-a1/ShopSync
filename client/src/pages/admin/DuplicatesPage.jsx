import AdminPageHeader from '@/components/admin/AdminPageHeader.jsx';
import DuplicateCard from '@/components/admin/DuplicateCard.jsx';
import { useDuplicates } from '@/hooks/useDuplicates.js';
import { useToast } from '@/hooks/useToast.jsx';
import { GitCompareArrows } from 'lucide-react';

function DuplicateSkeleton() {
  return (
    <div className="rounded-2xl border border-slate-200/60 bg-white p-5 shadow-sm">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="aspect-square skeleton rounded-2xl" />
        <div className="aspect-square skeleton rounded-2xl" />
      </div>
    </div>
  );
}

export default function DuplicatesPage() {
  const { flags, loading, resolveFlag } = useDuplicates();
  const { showToast } = useToast();

  const handleResolve = async (id, action) => {
    try {
      await resolveFlag(id, action);
      showToast('Duplicate resolved');
    } catch (err) {
      showToast(err.response?.data?.message || 'Resolution failed', 'error');
    }
  };

  return (
    <>
      <AdminPageHeader
        eyebrow="Moderation"
        title="Duplicates"
        description={`${flags.length} pending duplicate flag${flags.length === 1 ? '' : 's'}`}
      />

      {loading ? (
        <div className="mt-6 space-y-4">
          <DuplicateSkeleton />
          <DuplicateSkeleton />
        </div>
      ) : flags.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-slate-300/80 bg-white p-10 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
            <GitCompareArrows className="h-7 w-7" />
          </div>
          <h2 className="mt-5 text-lg font-black text-slate-950">No duplicate flags</h2>
          <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-slate-500">
            Pending duplicate pairs will appear here when the bot detects similar products.
          </p>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {flags.map((flag) => (
            <DuplicateCard key={flag._id} flag={flag} onResolve={handleResolve} />
          ))}
        </div>
      )}
    </>
  );
}
