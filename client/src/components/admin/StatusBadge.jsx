const STYLES = {
  live: 'bg-emerald-50 text-emerald-700',
  pending_review: 'bg-amber-50 text-amber-700',
  inactive: 'bg-slate-100 text-slate-600',
  duplicate: 'bg-red-50 text-red-700',
};

const LABELS = {
  live: 'Live',
  pending_review: 'Pending',
  inactive: 'Inactive',
  duplicate: 'Duplicate',
};

export default function StatusBadge({ status }) {
  const style = STYLES[status] || STYLES.inactive;
  const label = LABELS[status] || status;

  return (
    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${style}`}>
      {label}
    </span>
  );
}
