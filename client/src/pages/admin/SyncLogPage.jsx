import { useEffect, useState } from 'react';
import AdminPageHeader from '@/components/admin/AdminPageHeader.jsx';
import SyncLogItem from '@/components/admin/SyncLogItem.jsx';
import { useSyncLog } from '@/hooks/useSyncLog.js';
import { ChevronLeft, ChevronRight, RefreshCw } from 'lucide-react';

function LogSkeleton() {
  return (
    <div className="flex items-center gap-4 px-5 py-4">
      <div className="h-10 w-10 skeleton rounded-xl" />
      <div className="flex-1 space-y-2">
        <div className="h-4 w-32 skeleton" />
        <div className="h-3 w-48 skeleton" />
      </div>
    </div>
  );
}

export default function SyncLogPage() {
  const [page, setPage] = useState(1);
  const { logs, pages, loading, refresh } = useSyncLog(page);

  useEffect(() => {
    const interval = setInterval(refresh, 30000);
    return () => clearInterval(interval);
  }, [refresh]);

  return (
    <>
      <AdminPageHeader
        eyebrow="Activity"
        title="Sync Log"
        description="Telegram sync events and admin actions."
        actions={
          <button type="button" onClick={refresh} className="btn-secondary">
            <RefreshCw className="h-4 w-4" />
            Refresh now
          </button>
        }
      />

      <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200/60 bg-white shadow-sm">
        <div className="divide-y divide-slate-100">
          {loading ? (
            Array.from({ length: 5 }).map((_, i) => <LogSkeleton key={i} />)
          ) : logs.length === 0 ? (
            <div className="p-10 text-center text-sm font-semibold text-slate-500">
              No log entries yet
            </div>
          ) : (
            logs.map((log) => <SyncLogItem key={log._id} log={log} />)
          )}
        </div>

        {pages > 1 && (
          <div className="flex items-center justify-center gap-3 border-t border-slate-100 p-4">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="btn-secondary disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </button>
            <span className="text-sm font-semibold text-slate-500">
              Page {page} of {pages}
            </span>
            <button
              type="button"
              disabled={page >= pages}
              onClick={() => setPage((p) => p + 1)}
              className="btn-secondary disabled:opacity-40"
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </>
  );
}
