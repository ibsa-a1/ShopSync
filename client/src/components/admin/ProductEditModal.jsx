import { useEffect, useState } from 'react';
import Modal from '@/components/common/Modal.jsx';
import { useCategories } from '@/hooks/useCategories.js';
import { createProduct, updateProduct } from '@/services/products.api.js';
import { PRODUCT_STATUS } from '@/utils/constants.js';

const REVIEW_REASONS = [
  { value: '', label: 'None' },
  { value: 'duplicate', label: 'Duplicate' },
  { value: 'image_failed', label: 'Image failed' },
  { value: 'category_unmatched', label: 'Category unmatched' },
  { value: 'multiple', label: 'Multiple reasons' },
];

export default function ProductEditModal({ product, isOpen, onClose, onSave }) {
  const { categories } = useCategories();
  const isCreating = !product;
  const [form, setForm] = useState({
    name: '',
    price: '',
    description: '',
    category: '',
    images: '',
    tags: '',
    status: PRODUCT_STATUS.LIVE,
    review_reason: '',
    admin_notes: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setForm({
      name: product?.name || '',
      price: product?.price ?? '',
      description: product?.description || '',
      category: product?.category?._id || product?.category || '',
      images: (product?.images || []).join('\n'),
      tags: (product?.tags || []).join(', '),
      status: product?.status || PRODUCT_STATUS.LIVE,
      review_reason: product?.review_reason || '',
      admin_notes: product?.admin_notes || '',
    });
    setError('');
  }, [product, isOpen]);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const images = form.images
        .split(/\n|,/)
        .map((url) => url.trim())
        .filter(Boolean);
      const payload = {
        name: form.name.trim(),
        price: Number(form.price),
        description: form.description.trim(),
        category: form.category || null,
        images,
        tags: form.tags
          .split(',')
          .map((t) => t.trim().toLowerCase())
          .filter(Boolean),
        status: form.status,
        review_reason: form.review_reason,
        admin_notes: form.admin_notes.trim(),
      };

      const { data } = isCreating
        ? await createProduct(payload)
        : await updateProduct(product._id, payload);
      onSave?.(data.data.product);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update product');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={isCreating ? 'Add product' : 'Edit product'} size="lg">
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
          <label className="text-sm font-semibold text-ink">Image URLs</label>
          <textarea
            rows={3}
            value={form.images}
            onChange={handleChange('images')}
            className="input-field mt-1.5 resize-none"
            placeholder="One image URL per line"
          />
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

        <div>
          <label className="text-sm font-semibold text-ink">Review reason</label>
          <select
            value={form.review_reason}
            onChange={handleChange('review_reason')}
            className="input-field mt-1.5"
          >
            {REVIEW_REASONS.map((reason) => (
              <option key={reason.value} value={reason.value}>
                {reason.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-sm font-semibold text-ink">Admin notes</label>
          <textarea
            rows={3}
            value={form.admin_notes}
            onChange={handleChange('admin_notes')}
            className="input-field mt-1.5 resize-none"
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary">
            Cancel
          </button>
          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? 'Saving…' : isCreating ? 'Create product' : 'Save changes'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
