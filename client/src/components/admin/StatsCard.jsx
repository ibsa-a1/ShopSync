const COLOR_VARIANTS = {
  default: 'bg-accent/10 text-accent',
  green: 'bg-emerald-50 text-emerald-600',
  amber: 'bg-amber-50 text-amber-600',
  red: 'bg-red-50 text-red-600',
};

export default function StatsCard({ title, value, icon: Icon, description, colorVariant = 'default' }) {
  const iconTone = COLOR_VARIANTS[colorVariant] || COLOR_VARIANTS.default;

  return (
    <article className="rounded-2xl border border-slate-200/60 bg-white p-5 shadow-sm transition hover:shadow-md">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-bold text-slate-500">{title}</p>
          <p className="mt-2 text-2xl font-black text-slate-950">{value}</p>
        </div>
        {Icon && (
          <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${iconTone}`}>
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
      {description && (
        <p className="mt-4 text-sm leading-relaxed text-slate-500">{description}</p>
      )}
    </article>
  );
}
