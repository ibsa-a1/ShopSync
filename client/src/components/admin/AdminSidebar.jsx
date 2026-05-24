import { ClipboardList, Copy, LayoutDashboard, LogOut, Package, Store, Tag, ChevronLeft, ChevronRight } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useContext, useState } from 'react';
import { AuthContext } from '@/context/auth.context.js';
import brand from '@/brand.config.js';

const navItems = [
  { to: '/admin', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/admin/products', icon: Package, label: 'Products' },
  { to: '/admin/duplicates', icon: Copy, label: 'Duplicates' },
  { to: '/admin/logs', icon: ClipboardList, label: 'Sync Log' },
  { to: '/admin/categories', icon: Tag, label: 'Categories' },
];

export default function AdminSidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useContext(AuthContext);
  const [collapsed, setCollapsed] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <aside
      className={`border-b border-slate-800 bg-gradient-to-b from-slate-950 via-slate-950 to-slate-900 text-white transition-all duration-300 lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:border-b-0 lg:border-r lg:border-slate-800/60 ${
        collapsed ? 'lg:w-20' : 'lg:w-72'
      }`}
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800/60 px-4 py-4 lg:px-5">
        <Link to="/" className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-accent to-accent-dark text-white shadow-lg shadow-accent/20">
            <Store className="h-5 w-5" />
          </span>
          {!collapsed && (
            <span className="hidden lg:block">
              <span className="block text-sm font-black tracking-tight">{brand.shopName}</span>
              <span className="text-[11px] font-semibold text-slate-400">Admin Console</span>
            </span>
          )}
        </Link>
        <button
          type="button"
          onClick={() => setCollapsed((v) => !v)}
          className="hidden rounded-lg p-1.5 text-slate-400 transition hover:bg-white/5 hover:text-white lg:inline-flex"
          aria-label="Toggle sidebar"
        >
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
      </div>

      {/* Nav */}
      <nav className="px-3 py-3 lg:flex-1 lg:py-4">
        {!collapsed && (
          <p className="mb-2 hidden px-3 text-[10px] font-bold uppercase tracking-widest text-slate-500 lg:block">
            Navigation
          </p>
        )}
        <ul className="grid grid-cols-2 gap-1 sm:grid-cols-5 lg:block lg:space-y-0.5">
          {navItems.map((item) => {
            const active =
              item.to === '/admin'
                ? location.pathname === item.to
                : location.pathname.startsWith(item.to);
            return (
              <li key={item.to}>
                <Link
                  to={item.to}
                  className={`flex items-center justify-center gap-3 rounded-xl px-3 py-2.5 text-xs font-bold transition-all duration-200 sm:text-sm lg:justify-start ${
                    active
                      ? 'bg-white text-slate-950 shadow-sm shadow-white/10'
                      : 'text-slate-400 hover:bg-white/[0.06] hover:text-white'
                  } ${collapsed ? 'lg:justify-center lg:px-0' : ''}`}
                  title={collapsed ? item.label : undefined}
                >
                  <item.icon className="h-[18px] w-[18px] shrink-0" />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Storefront link */}
      {!collapsed && (
        <div className="hidden border-t border-slate-800/60 p-3 lg:block">
          <Link
            to="/"
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-400 transition hover:bg-white/[0.06] hover:text-white"
          >
            <Store className="h-4 w-4" />
            Visit storefront
          </Link>
        </div>
      )}

      {/* Logout */}
      <div className={`hidden border-t border-slate-800/60 p-3 lg:block ${collapsed ? 'text-center' : ''}`}>
        <button
          type="button"
          onClick={handleLogout}
          className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold text-red-300/80 transition-all duration-200 hover:bg-red-500/10 hover:text-red-200 ${
            collapsed ? 'justify-center px-0' : ''
          }`}
          title={collapsed ? 'Logout' : undefined}
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {!collapsed && 'Logout'}
        </button>
      </div>
    </aside>
  );
}
