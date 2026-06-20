import { useEffect, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';

export default function SearchBar({ value = '', onChange, placeholder = 'Search products…' }) {
  const [localValue, setLocalValue] = useState(value);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  useEffect(() => {
    setLocalValue(value);
  }, [value]);

  useEffect(() => {
    const timer = setTimeout(() => {
      onChangeRef.current?.(localValue);
    }, 400);

    return () => clearTimeout(timer);
  }, [localValue]);

  return (
    <div className="flex items-center gap-3 rounded-2xl border border-border bg-white px-4 py-3 shadow-sm focus-within:border-accent focus-within:ring-4 focus-within:ring-accent/15">
      <Search className="h-5 w-5 shrink-0 text-slate-400" />
      <input
        type="search"
        value={localValue}
        onChange={(e) => setLocalValue(e.target.value)}
        placeholder={placeholder}
        className="flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-slate-400"
      />
      {localValue && (
        <button
          type="button"
          onClick={() => setLocalValue('')}
          className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-50 hover:text-slate-600"
          aria-label="Clear search"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
