import AdminSidebar from '@/components/admin/AdminSidebar.jsx';
import brand from '@/brand.config.js';

export default function AdminLayout({ children }) {
  return (
    <div className="min-h-screen bg-slate-100 lg:flex">
      <AdminSidebar />
      <main className="min-w-0 flex-1">
        <div className="border-b border-slate-200 bg-white px-4 py-4 shadow-sm lg:px-8">
          <p className="text-xs font-bold uppercase tracking-wide text-slate-400">Admin workspace</p>
          <p className="mt-1 text-sm font-semibold text-slate-700">{brand.shopName}</p>
        </div>
        <div className="px-4 py-6 lg:px-8">{children}</div>
      </main>
    </div>
  );
}
