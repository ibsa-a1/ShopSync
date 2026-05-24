/**
 * Shared heading block for admin page stubs (phase 5).
 */
export default function AdminPageHeader({ eyebrow = 'Admin', title, description, actions }) {
  return (
    <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-accent">{eyebrow}</p>
        <h1 className="font-display mt-2 text-3xl font-black tracking-tight text-slate-950">
          {title}
        </h1>
        {description && (
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-500">{description}</p>
        )}
      </div>
      {actions && <div className="shrink-0">{actions}</div>}
    </div>
  );
}
