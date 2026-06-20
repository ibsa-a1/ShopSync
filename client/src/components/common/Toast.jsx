import { CheckCircle2, Info, TriangleAlert, X, XCircle } from 'lucide-react';
import { useToast } from '@/hooks/useToast.jsx';

const VARIANTS = {
  success: {
    icon: CheckCircle2,
    className: 'border-emerald-200 bg-emerald-50 text-emerald-800',
    iconClass: 'text-emerald-600',
  },
  warning: {
    icon: TriangleAlert,
    className: 'border-amber-200 bg-amber-50 text-amber-800',
    iconClass: 'text-amber-600',
  },
  error: {
    icon: XCircle,
    className: 'border-red-200 bg-red-50 text-red-800',
    iconClass: 'text-red-600',
  },
  info: {
    icon: Info,
    className: 'border-sky-200 bg-sky-50 text-sky-800',
    iconClass: 'text-sky-600',
  },
};

export default function Toast() {
  const { toasts, dismissToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2">
      {toasts.map((toast) => {
        const variant = VARIANTS[toast.type] || VARIANTS.info;
        const Icon = variant.icon;

        return (
          <div
            key={toast.id}
            className={`flex min-w-[280px] max-w-sm items-center gap-3 rounded-2xl border px-4 py-3 shadow-lg animate-slide-up ${variant.className}`}
            role="alert"
          >
            <Icon className={`h-5 w-5 shrink-0 ${variant.iconClass}`} />
            <p className="flex-1 text-sm font-semibold">{toast.message}</p>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="rounded-lg p-1 opacity-70 transition hover:opacity-100"
              aria-label="Dismiss"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
