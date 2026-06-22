import { useMemo, useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import AdminPageHeader from '@/components/admin/AdminPageHeader.jsx';
import SearchBar from '@/components/storefront/SearchBar.jsx';
import ProductsTable from '@/components/admin/ProductsTable.jsx';
import ProductEditModal from '@/components/admin/ProductEditModal.jsx';
import Modal from '@/components/common/Modal.jsx';
import { useProducts } from '@/hooks/useProducts.js';
import { useCategories } from '@/hooks/useCategories.js';
import { useToast } from '@/hooks/useToast.jsx';
import { deleteProduct } from '@/services/products.api.js';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';

export default function ProductsAdminPage() {
  const [searchParams] = useSearchParams();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState(searchParams.get('status') || '');
  const [source, setSource] = useState('');
  const [reviewReason, setReviewReason] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  const [editProduct, setEditProduct] = useState(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const { showToast } = useToast();
  const { categories } = useCategories();

  useEffect(() => {
    const urlStatus = searchParams.get('status');
    if (urlStatus) setStatus(urlStatus);
  }, [searchParams]);

  const params = useMemo(
    () => ({
      search: search || undefined,
      status: status || undefined,
      source: source || undefined,
      review_reason: reviewReason || undefined,
      category: category || undefined,
      page,
      limit: 20,
    }),
    [search, status, source, reviewReason, category, page]
  );

  const { products, pages, loading, error, fetchProducts } = useProducts(params);

  const handleSave = () => {
    fetchProducts();
    showToast('Product saved successfully');
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await deleteProduct(deleteId);
      showToast('Product marked as inactive');
      setDeleteId(null);
      fetchProducts();
    } catch (err) {
      showToast(err.response?.data?.message || 'Delete failed', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const resetPage = () => setPage(1);

  return (
    <>
      <AdminPageHeader
        eyebrow="Catalog"
        title="Products"
        description="Manage all synced and manual products."
        actions={
          <button type="button" onClick={() => setCreateOpen(true)} className="btn-primary">
            <Plus className="h-4 w-4" />
            Add product
          </button>
        }
      />

      <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200/60 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4">
          <div className="max-w-sm flex-1">
            <SearchBar
              value={search}
              onChange={(value) => {
                setSearch(value);
                resetPage();
              }}
              placeholder="Search products…"
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <select
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                resetPage();
              }}
              className="input-field w-full"
            >
              <option value="">All statuses</option>
              <option value="live">Live</option>
              <option value="pending_review">Pending review</option>
              <option value="inactive">Inactive</option>
            </select>
            <select
              value={source}
              onChange={(e) => {
                setSource(e.target.value);
                resetPage();
              }}
              className="input-field w-full"
            >
              <option value="">All sources</option>
              <option value="telegram">Telegram</option>
              <option value="manual">Manual</option>
            </select>
            <select
              value={reviewReason}
              onChange={(e) => {
                setReviewReason(e.target.value);
                resetPage();
              }}
              className="input-field w-full"
            >
              <option value="">All review reasons</option>
              <option value="duplicate">Duplicate</option>
              <option value="image_failed">Image failed</option>
              <option value="category_unmatched">Category unmatched</option>
              <option value="multiple">Multiple</option>
            </select>
            <select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                resetPage();
              }}
              className="input-field w-full"
            >
              <option value="">All categories</option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat.slug}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {error && (
          <div className="border-b border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <ProductsTable
          products={products}
          loading={loading}
          onEdit={setEditProduct}
          onDelete={setDeleteId}
        />

        {pages > 1 && (
          <div className="flex items-center justify-center gap-3 border-t border-slate-100 p-4">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="btn-secondary disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </button>
            <span className="text-sm font-semibold text-slate-500">
              Page {page} of {pages}
            </span>
            <button
              type="button"
              disabled={page >= pages}
              onClick={() => setPage((p) => p + 1)}
              className="btn-secondary disabled:opacity-40"
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      <ProductEditModal
        product={editProduct}
        isOpen={Boolean(editProduct)}
        onClose={() => setEditProduct(null)}
        onSave={handleSave}
      />

      <ProductEditModal
        product={null}
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        onSave={handleSave}
      />

      <Modal
        isOpen={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        title="Delete product?"
        size="sm"
      >
        <p className="text-sm text-slate-600">
          This will mark the product as inactive. It will no longer appear on the storefront.
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" onClick={() => setDeleteId(null)} className="btn-secondary">
            Cancel
          </button>
          <button
            type="button"
            disabled={deleting}
            onClick={handleDelete}
            className="rounded-xl bg-red-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-red-700 disabled:opacity-50"
          >
            {deleting ? 'Deleting…' : 'Delete'}
          </button>
        </div>
      </Modal>
    </>
  );
}
