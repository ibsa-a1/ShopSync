import { SlidersHorizontal } from 'lucide-react';
import { SORT_OPTIONS } from '@/utils/constants.js';

export default function SortControls({ value = 'newest', onChange }) {
  return (
    <div className="flex items-center gap-2 rounded-2xl border border-border bg-white px-3 py-2 shadow-sm">
      <SlidersHorizontal className="h-4 w-4 shrink-0 text-slate-400" />
      <select
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        className="cursor-pointer bg-transparent text-sm font-semibold text-ink outline-none"
        aria-label="Sort products"
      >
        {SORT_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}
