import AdminLayout from '@/components/admin/AdminLayout.jsx';
import { CheckCircle2, Clock, TriangleAlert } from 'lucide-react';

const logPreview = [
  { icon: CheckCircle2, title: 'Product synced', tone: 'text-emerald-600 bg-emerald-50' },
  { icon: TriangleAlert, title: 'Duplicate flagged', tone: 'text-amber-600 bg-amber-50' },
  { icon: Clock, title: 'Webhook received', tone: 'text-sky-600 bg-sky-50' },
];

export default function SyncLogPage() {
  return (
    <AdminLayout>
      <p className="text-xs font-black uppercase tracking-wide text-accent">Admin route</p>
      <h1 className="mt-2 text-3xl font-black tracking-tight text-slate-950">Sync Log</h1>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
        Sync log route is prepared for Telegram event history. Phase 7 will wire
        this to `/api/admin/logs` with pagination and auto-refresh.
      </p>

      <div className="mt-6 rounded-lg border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-5 py-4">
          <p className="text-sm font-black text-slate-950">Event feed preview</p>
        </div>
        <div className="divide-y divide-slate-100">
          {logPreview.map((item) => (
            <div key={item.title} className="flex items-center gap-4 px-5 py-4">
              <div className={`flex h-10 w-10 items-center justify-center rounded-full ${item.tone}`}>
                <item.icon className="h-5 w-5" />
              </div>
              <div>
                <p className="font-black text-slate-900">{item.title}</p>
                <p className="text-sm text-slate-500">Prepared UI row for future log data</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
}
