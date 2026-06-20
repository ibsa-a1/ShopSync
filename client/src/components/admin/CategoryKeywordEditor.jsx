import { useState } from 'react';
import { X } from 'lucide-react';
import { addKeyword, removeKeyword } from '@/services/categories.api.js';

export default function CategoryKeywordEditor({ category, onUpdate }) {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const keywords = category.keywords || [];

  const handleAdd = async (raw) => {
    const keyword = raw.trim().toLowerCase();
    if (!keyword || keywords.includes(keyword)) return;

    setLoading(true);
    setError('');
    try {
      const { data } = await addKeyword(category._id, keyword);
      onUpdate?.(data.data.category);
      setInput('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add keyword');
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async (keyword) => {
    setLoading(true);
    setError('');
    try {
      const { data } = await removeKeyword(category._id, keyword);
      onUpdate?.(data.data.category);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to remove keyword');
    } finally {
      setLoading(false);
    }
  };

  const onKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      handleAdd(input);
    }
  };

  return (
    <div className="mt-4 border-t border-slate-100 pt-4">
      <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Keywords</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {keywords.map((keyword) => (
          <span
            key={keyword}
            className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700"
          >
            {keyword}
            <button
              type="button"
              disabled={loading}
              onClick={() => handleRemove(keyword)}
              className="rounded-full p-0.5 hover:bg-slate-200"
              aria-label={`Remove ${keyword}`}
            >
              <X className="h-3 w-3" />
            </button>
          </span>
        ))}
      </div>
      <input
        type="text"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={onKeyDown}
        disabled={loading}
        placeholder="Type keyword, press Enter"
        className="input-field mt-3"
      />
      {error && <p className="mt-2 text-xs font-medium text-red-600">{error}</p>}
    </div>
  );
}
