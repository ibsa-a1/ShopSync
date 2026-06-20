import { useEffect, useState } from 'react';
import Modal from '@/components/common/Modal.jsx';
import { useCategories } from '@/hooks/useCategories.js';
import { updateProduct } from '@/services/products.api.js';
import { PRODUCT_STATUS } from '@/utils/constants.js';

export default function ProductEditModal({ product, isOpen, onClose, onSave }) {
  const { categories } = useCategories();
  const [form, setForm] = useState({
    name: '',
    price: '',
    description: '',
    category: '',
    tags: '',
    status: PRODUCT_STATUS.LIVE,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (product) {
      setForm({
        name: product.name || '',
        price: product.price ?? '',
        description: product.description || '',
        category: product.category?._id || product.category || '',
        tags: (product.tags || []).join(', '),
        status: product.status || PRODUCT_STATUS.LIVE,
      });
      setError('');
    }
  }, [product]);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!product) return;

    setLoading(true);
    setError('');
    try {
      const payload = {
        name: form.name.trim(),
        price: Number(form.price),
        description: form.description.trim(),
        category: form.category || null,
        tags: form.tags
          .split(',')
          .map((t) => t.trim().toLowerCase())
          .filter(Boolean),
        status: form.status,
      };

      const { data } = await updateProduct(product._id, payload);
      onSave?.(data.data.product);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update product');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Edit product" size="lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
            {error}
          </div>
        )}

        <div>
          <label className="text-sm font-semibold text-ink">Name</label>
          <input
            type="text"
            required
            value={form.name}
            onChange={handleChange('name')}
            className="input-field mt-1.5"
          />
        </div>

        <div>
          <label className="text-sm font-semibold text-ink">Price</label>
          <input
            type="number"
            required
            min="0"
            step="0.01"
            value={form.price}
            onChange={handleChange('price')}
            className="input-field mt-1.5"
          />
        </div>

        <div>
          <label className="text-sm font-semibold text-ink">Description</label>
          <textarea
            rows={4}
            value={form.description}
            onChange={handleChange('description')}
            className="input-field mt-1.5 resize-none"
          />
        </div>

        <div>
          <label className="text-sm font-semibold text-ink">Category</label>
          <select
            value={form.category}
            onChange={handleChange('category')}
            className="input-field mt-1.5"
          >
            <option value="">Uncategorized</option>
            {categories.map((cat) => (
              <option key={cat._id} value={cat._id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-sm font-semibold text-ink">Tags (comma-separated)</label>
          <input
            type="text"
            value={form.tags}
            onChange={handleChange('tags')}
            className="input-field mt-1.5"
            placeholder="summer, sale, new"
          />
        </div>

        <div>
          <label className="text-sm font-semibold text-ink">Status</label>
          <select
            value={form.status}
            onChange={handleChange('status')}
            className="input-field mt-1.5"
          >
            <option value={PRODUCT_STATUS.LIVE}>Live</option>
            <option value={PRODUCT_STATUS.PENDING_REVIEW}>Pending review</option>
            <option value={PRODUCT_STATUS.INACTIVE}>Inactive</option>
          </select>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary">
            Cancel
          </button>
          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? 'Saving…' : 'Save changes'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
