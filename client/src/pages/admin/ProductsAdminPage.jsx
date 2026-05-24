import AdminLayout from '@/components/admin/AdminLayout.jsx';
import { Edit3, ExternalLink, MoreHorizontal, Search } from 'lucide-react';

export default function ProductsAdminPage() {
  return (
    <AdminLayout>
      <div>
        <p className="text-xs font-black uppercase tracking-wide text-accent">Admin route</p>
        <h1 className="mt-2 text-3xl font-black tracking-tight text-slate-950">Products</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
          Products admin route, table shell, and edit-action surfaces are ready
          for Phase 7 data integration.
        </p>
      </div>

      <div className="mt-6 rounded-lg border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 md:flex-row md:items-center md:justify-between">
          <div className="flex max-w-sm items-center gap-2 rounded-md border border-slate-200 px-3 py-2 text-slate-400">
            <Search className="h-4 w-4" />
            <span className="text-sm font-semibold">Search products shell</span>
          </div>
          <button className="rounded-md bg-slate-950 px-4 py-2 text-sm font-black text-white">
            Add product
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-slate-50 text-xs font-black uppercase tracking-wide text-slate-400">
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
                <tr key={name}>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-md bg-slate-100" />
                      <span className="font-black text-slate-900">{name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-4 font-semibold text-slate-500">
                    {index === 0 ? 'Footwear' : index === 1 ? 'Electronics' : 'Clothing'}
                  </td>
                  <td className="px-4 py-4">
                    <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-black text-emerald-700">
                      Live
                    </span>
                  </td>
                  <td className="px-4 py-4 font-black text-slate-900">${index === 0 ? '49.99' : index === 1 ? '89.00' : '35.50'}</td>
                  <td className="px-4 py-4">
                    <div className="flex justify-end gap-2">
                      <button className="rounded-md border border-slate-200 p-2 text-slate-500">
                        <ExternalLink className="h-4 w-4" />
                      </button>
                      <button className="rounded-md border border-slate-200 p-2 text-slate-500">
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button className="rounded-md border border-slate-200 p-2 text-slate-500">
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
    </AdminLayout>
  );
}
