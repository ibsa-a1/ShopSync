import { CheckCircle2, TriangleAlert, XCircle } from 'lucide-react';

function timeAgo(dateString) {
  if (!dateString) return '';
  const diff = Date.now() - new Date(dateString).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

const STATUS_CONFIG = {
  success: { icon: CheckCircle2, tone: 'text-emerald-600 bg-emerald-50' },
  warning: { icon: TriangleAlert, tone: 'text-amber-600 bg-amber-50' },
  error: { icon: XCircle, tone: 'text-red-600 bg-red-50' },
};

export default function SyncLogItem({ log }) {
  const config = STATUS_CONFIG[log.status] || STATUS_CONFIG.success;
  const Icon = config.icon;

  return (
    <div className="flex items-center gap-4 px-5 py-4 transition hover:bg-slate-50">
      <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${config.tone}`}>
        <Icon className="h-5 w-5" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="font-bold text-slate-900">{log.action?.replace(/_/g, ' ')}</p>
        <p className="text-sm text-slate-500">{log.message}</p>
        {log.product_id?.name && (
          <p className="mt-1 text-xs font-semibold text-accent">{log.product_id.name}</p>
        )}
      </div>
      <span className="shrink-0 text-xs font-semibold text-slate-400">
        {timeAgo(log.created_at)}
      </span>
    </div>
  );
}
