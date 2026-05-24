import AdminLayout from '@/components/admin/AdminLayout.jsx';
import { Bot, ClipboardList, Package, ShieldCheck } from 'lucide-react';

const cards = [
  { title: 'Products route', value: 'Ready', icon: Package, text: 'Admin products path is mounted.' },
  { title: 'Bot sync', value: 'Shell', icon: Bot, text: 'Log and sync views are prepared.' },
  { title: 'Protected routes', value: 'Active', icon: ShieldCheck, text: 'PrivateRoute guards admin pages.' },
  { title: 'Logs route', value: 'Ready', icon: ClipboardList, text: 'Sync log path is mounted.' },
];

export default function DashboardPage() {
  return (
    <AdminLayout>
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-black uppercase tracking-wide text-accent">Phase 5 dashboard</p>
          <h1 className="mt-2 text-3xl font-black tracking-tight text-slate-950">Dashboard</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
            The admin workspace is fully routed and styled. Phase 7 will replace
            these readiness cards with live stats and bot health data.
          </p>
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <article key={card.title} className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-bold text-slate-500">{card.title}</p>
                <p className="mt-2 text-2xl font-black text-slate-950">{card.value}</p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-md bg-accent/10 text-accent">
                <card.icon className="h-5 w-5" />
              </div>
            </div>
            <p className="mt-4 text-sm leading-6 text-slate-500">{card.text}</p>
          </article>
        ))}
      </div>

      <div className="mt-6 rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-black text-slate-950">Next admin build target</h2>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-500">
          The next admin phase should add real stats, products table, duplicate
          resolver, sync log feed, and category keyword management without changing
          the backend logic.
        </p>
      </div>
    </AdminLayout>
  );
}
