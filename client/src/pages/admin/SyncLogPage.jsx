import AdminPageHeader from '@/components/admin/AdminPageHeader.jsx';
import { CheckCircle2, Clock, TriangleAlert } from 'lucide-react';

const logPreview = [
  { icon: CheckCircle2, title: 'Product synced', tone: 'text-emerald-600 bg-emerald-50' },
  { icon: TriangleAlert, title: 'Duplicate flagged', tone: 'text-amber-600 bg-amber-50' },
  { icon: Clock, title: 'Webhook received', tone: 'text-sky-600 bg-sky-50' },
];

export default function SyncLogPage() {
  return (
    <>
      <AdminPageHeader
        eyebrow="Activity"
        title="Sync Log"
        description="Telegram event feed route is prepared. Phase 7 wires this to /api/admin/logs with pagination and auto-refresh."
      />

      <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200/60 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-5 py-4">
          <p className="text-sm font-bold text-slate-950">Event feed preview</p>
        </div>
        <div className="divide-y divide-slate-100">
          {logPreview.map((item) => (
            <div key={item.title} className="flex items-center gap-4 px-5 py-4 transition hover:bg-slate-50/50">
              <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${item.tone}`}>
                <item.icon className="h-5 w-5" />
              </div>
              <div>
                <p className="font-bold text-slate-900">{item.title}</p>
                <p className="text-sm text-slate-500">Placeholder row for future log data</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
