import { ClipboardList, Copy, LayoutDashboard, LogOut, Package, Store, Tag } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useContext } from 'react';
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

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <aside className="border-b border-slate-200 bg-slate-950 text-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-72 lg:flex-col lg:border-b-0 lg:border-r lg:border-slate-800">
      <div className="flex items-center justify-between border-b border-slate-800 px-4 py-4 lg:block lg:px-5">
        <Link to="/" className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-md bg-accent text-white">
            <Store className="h-5 w-5" />
          </span>
          <span>
            <span className="block text-base font-black">{brand.shopName}</span>
            <span className="text-xs font-semibold text-slate-400">Admin console</span>
          </span>
        </Link>
        <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-slate-300 lg:mt-4 lg:inline-block">
          Phase 5
        </span>
      </div>

      <nav className="px-3 py-3 lg:flex-1 lg:py-5">
        <ul className="grid grid-cols-2 gap-1 sm:grid-cols-5 lg:block lg:space-y-1">
          {navItems.map((item) => {
            const active =
              item.to === '/admin'
                ? location.pathname === item.to
                : location.pathname.startsWith(item.to);
            return (
              <li key={item.to}>
                <Link
                  to={item.to}
                  className={`flex items-center justify-center gap-2 rounded-md px-3 py-2.5 text-xs font-bold transition sm:text-sm lg:justify-start ${
                    active
                      ? 'bg-white text-slate-950'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <item.icon className="h-4 w-4" />
                  <span className="truncate">{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="hidden border-t border-slate-800 p-3 lg:block">
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-sm font-bold text-red-200 transition hover:bg-red-500/10 hover:text-red-100"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </button>
      </div>
    </aside>
  );
}
