import AdminPageHeader from '@/components/admin/AdminPageHeader.jsx';
import { Edit3, ExternalLink, MoreHorizontal, Search } from 'lucide-react';

export default function ProductsAdminPage() {
  return (
    <>
      <AdminPageHeader
        eyebrow="Catalog"
        title="Products"
        description="Products admin route and table shell are ready for Phase 7 data integration."
      />

      <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200/60 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 md:flex-row md:items-center md:justify-between">
          <div className="flex max-w-sm items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-slate-400">
            <Search className="h-4 w-4 shrink-0" />
            <span className="text-sm font-semibold">Search products (coming soon)</span>
          </div>
          <button
            type="button"
            className="rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-slate-800"
          >
            Add product
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {['Blue Leather Sneakers', 'Wireless Headphones', 'Cotton Hoodie'].map((name, index) => (
                <tr key={name} className="transition hover:bg-slate-50/80">
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-xl bg-slate-100" />
                      <span className="font-bold text-slate-900">{name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-4 font-semibold text-slate-500">
                    {index === 0 ? 'Footwear' : index === 1 ? 'Electronics' : 'Clothing'}
                  </td>
                  <td className="px-4 py-4">
                    <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                      Live
                    </span>
                  </td>
                  <td className="px-4 py-4 font-black text-slate-900">
                    ${index === 0 ? '49.99' : index === 1 ? '89.00' : '35.50'}
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        className="rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:bg-slate-50"
                        aria-label="View source"
                      >
                        <ExternalLink className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        className="rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:bg-slate-50"
                        aria-label="Edit"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        className="rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:bg-slate-50"
                        aria-label="More"
                      >
                        <MoreHorizontal className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
