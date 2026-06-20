import { useState } from 'react';
import AdminPageHeader from '@/components/admin/AdminPageHeader.jsx';
import CategoryKeywordEditor from '@/components/admin/CategoryKeywordEditor.jsx';
import Modal from '@/components/common/Modal.jsx';
import { useCategories } from '@/hooks/useCategories.js';
import { useToast } from '@/hooks/useToast.jsx';
import {
  createCategory,
  updateCategory,
  deleteCategory,
} from '@/services/categories.api.js';
import { Edit3, Plus, Tags, Trash2 } from 'lucide-react';

export default function CategoriesPage() {
  const { categories, loading, refresh } = useCategories();
  const { showToast } = useToast();
  const [expandedId, setExpandedId] = useState(null);
  const [localCategories, setLocalCategories] = useState(null);
  const [addOpen, setAddOpen] = useState(false);
  const [editCategory, setEditCategory] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState({ name: '', slug: '', icon: '', order: 0 });
  const [submitting, setSubmitting] = useState(false);

  const list = localCategories || categories;

  const refreshList = () => {
    setLocalCategories(null);
    refresh();
  };

  const handleCategoryUpdate = (updated) => {
    setLocalCategories((prev) => {
      const base = prev || categories;
      return base.map((c) => (c._id === updated._id ? updated : c));
    });
  };

  const openAdd = () => {
    setForm({ name: '', slug: '', icon: '', order: list.length + 1 });
    setAddOpen(true);
  };

  const openEdit = (cat) => {
    setEditCategory(cat);
    setForm({
      name: cat.name,
      slug: cat.slug,
      icon: cat.icon || '',
      order: cat.order ?? 0,
    });
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await createCategory({
        ...form,
        slug: form.slug || form.name.toLowerCase().replace(/\s+/g, '-'),
      });
      showToast('Category created');
      setAddOpen(false);
      refreshList();
    } catch (err) {
      showToast(err.response?.data?.message || 'Create failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!editCategory) return;
    setSubmitting(true);
    try {
      await updateCategory(editCategory._id, form);
      showToast('Category updated');
      setEditCategory(null);
      refreshList();
    } catch (err) {
      showToast(err.response?.data?.message || 'Update failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSubmitting(true);
    try {
      await deleteCategory(deleteTarget._id);
      showToast('Category deleted');
      setDeleteTarget(null);
      refreshList();
    } catch (err) {
      showToast(err.response?.data?.message || 'Delete failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <AdminPageHeader
        eyebrow="Taxonomy"
        title="Categories"
        description="Manage categories and classification keywords."
        actions={
          <button type="button" onClick={openAdd} className="btn-primary">
            <Plus className="h-4 w-4" />
            Add category
          </button>
        }
      />

      <div className="mt-6 grid gap-4">
        {loading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-32 skeleton rounded-2xl" />
          ))
        ) : (
          list.map((cat) => (
            <article
              key={cat._id}
              className="rounded-2xl border border-slate-200/60 bg-white p-5 shadow-sm transition hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent/10 text-accent">
                    {cat.icon ? (
                      <span className="text-lg">{cat.icon}</span>
                    ) : (
                      <Tags className="h-5 w-5" />
                    )}
                  </div>
                  <div>
                    <h2 className="text-lg font-black text-slate-950">{cat.name}</h2>
                    <p className="text-xs font-semibold text-slate-400">/{cat.slug}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setExpandedId(expandedId === cat._id ? null : cat._id)}
                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-50"
                  >
                    {expandedId === cat._id ? 'Hide keywords' : 'Keywords'}
                  </button>
                  {cat.slug !== 'uncategorized' && (
                    <>
                      <button
                        type="button"
                        onClick={() => openEdit(cat)}
                        className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-slate-50"
                        aria-label="Edit category"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(cat)}
                        className="rounded-lg border border-red-200 p-2 text-red-500 hover:bg-red-50"
                        aria-label="Delete category"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </>
                  )}
                </div>
              </div>

              {expandedId === cat._id && (
                <CategoryKeywordEditor category={cat} onUpdate={handleCategoryUpdate} />
              )}
            </article>
          ))
        )}
      </div>

      <Modal isOpen={addOpen} onClose={() => setAddOpen(false)} title="Add category">
        <form onSubmit={handleCreate} className="space-y-4">
          <input
            type="text"
            required
            placeholder="Name"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            className="input-field"
          />
          <input
            type="text"
            placeholder="Slug (optional)"
            value={form.slug}
            onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
            className="input-field"
          />
          <input
            type="text"
            placeholder="Icon emoji"
            value={form.icon}
            onChange={(e) => setForm((f) => ({ ...f, icon: e.target.value }))}
            className="input-field"
          />
          <input
            type="number"
            placeholder="Order"
            value={form.order}
            onChange={(e) => setForm((f) => ({ ...f, order: Number(e.target.value) }))}
            className="input-field"
          />
          <button type="submit" disabled={submitting} className="btn-primary w-full">
            {submitting ? 'Creating…' : 'Create category'}
          </button>
        </form>
      </Modal>

      <Modal
        isOpen={Boolean(editCategory)}
        onClose={() => setEditCategory(null)}
        title="Edit category"
      >
        <form onSubmit={handleUpdate} className="space-y-4">
          <input
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            className="input-field"
          />
          <input
            type="text"
            value={form.slug}
            onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
            className="input-field"
          />
          <input
            type="text"
            value={form.icon}
            onChange={(e) => setForm((f) => ({ ...f, icon: e.target.value }))}
            className="input-field"
          />
          <input
            type="number"
            value={form.order}
            onChange={(e) => setForm((f) => ({ ...f, order: Number(e.target.value) }))}
            className="input-field"
          />
          <button type="submit" disabled={submitting} className="btn-primary w-full">
            {submitting ? 'Saving…' : 'Save changes'}
          </button>
        </form>
      </Modal>

      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete category?"
        size="sm"
      >
        <p className="text-sm text-slate-600">
          Products in &ldquo;{deleteTarget?.name}&rdquo; will be moved to Uncategorized.
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" onClick={() => setDeleteTarget(null)} className="btn-secondary">
            Cancel
          </button>
          <button
            type="button"
            disabled={submitting}
            onClick={handleDelete}
            className="rounded-xl bg-red-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-red-700 disabled:opacity-50"
          >
            Delete
          </button>
        </div>
      </Modal>
    </>
  );
}
