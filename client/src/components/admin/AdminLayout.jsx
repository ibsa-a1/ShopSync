import { Outlet } from 'react-router-dom';
import AdminSidebar from '@/components/admin/AdminSidebar.jsx';
import brand from '@/brand.config.js';
import { Bell } from 'lucide-react';

export default function AdminLayout() {
  return (
    <div className="min-h-screen bg-slate-100/80 lg:flex">
      <AdminSidebar />
      <main className="min-w-0 flex-1">
        <div className="border-b border-slate-200/80 bg-white/90 px-4 py-3.5 backdrop-blur-sm lg:px-8">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                Admin Workspace
              </p>
              <p className="mt-0.5 text-sm font-bold text-slate-700">{brand.shopName}</p>
            </div>
            <button
              type="button"
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200/80 text-slate-400 transition hover:bg-slate-50 hover:text-slate-600 focus-ring"
              aria-label="Notifications"
            >
              <Bell className="h-4 w-4" />
              <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-accent ring-2 ring-white" />
            </button>
          </div>
        </div>
        <div className="px-4 py-6 lg:px-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
