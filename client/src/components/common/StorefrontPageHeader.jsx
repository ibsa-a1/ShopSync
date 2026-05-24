/**
 * Shared heading block for storefront page stubs (phase 5).
 */
export default function StorefrontPageHeader({ eyebrow, title, description, actions }) {
  return (
    <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
      <div>
        {eyebrow && (
          <p className="text-xs font-bold uppercase tracking-widest text-accent">{eyebrow}</p>
        )}
        <h1 className="font-display mt-2 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
          {title}
        </h1>
        {description && (
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-500">{description}</p>
        )}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
    </div>
  );
}
