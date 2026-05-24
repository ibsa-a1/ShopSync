export default function Loader() {
  return (
    <div className="flex items-center justify-center p-12">
      <div className="relative">
        <div className="h-10 w-10 animate-spin rounded-full border-[3px] border-slate-200 border-t-accent" />
        <div className="absolute inset-0 h-10 w-10 animate-ping rounded-full border-[3px] border-accent/20" style={{ animationDuration: '1.5s' }} />
      </div>
    </div>
  );
}

export function PageLoader() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="text-center">
        <div className="relative mx-auto">
          <div className="h-12 w-12 animate-spin rounded-full border-[3px] border-slate-200 border-t-accent" />
        </div>
        <p className="mt-4 text-sm font-semibold text-slate-400 animate-pulse-gentle">Loading...</p>
      </div>
    </div>
  );
}

export function SkeletonCard() {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/60 bg-white shadow-sm">
      <div className="aspect-[4/3] skeleton" />
      <div className="p-4 space-y-3">
        <div className="h-3 w-20 skeleton" />
        <div className="h-4 w-3/4 skeleton" />
        <div className="flex items-center justify-between pt-1">
          <div className="h-4 w-16 skeleton" />
          <div className="h-8 w-20 skeleton rounded-lg" />
        </div>
      </div>
    </div>
  );
}
