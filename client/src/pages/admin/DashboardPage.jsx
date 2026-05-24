import AdminPageHeader from '@/components/admin/AdminPageHeader.jsx';
import { Bot, ClipboardList, Package, ShieldCheck } from 'lucide-react';

const cards = [
  { title: 'Products route', value: 'Ready', icon: Package, text: 'Admin products path is mounted.' },
  { title: 'Bot sync', value: 'Shell', icon: Bot, text: 'Log and sync views are prepared.' },
  { title: 'Protected routes', value: 'Active', icon: ShieldCheck, text: 'PrivateRoute guards admin pages.' },
  { title: 'Logs route', value: 'Ready', icon: ClipboardList, text: 'Sync log path is mounted.' },
];

export default function DashboardPage() {
  return (
    <>
      <AdminPageHeader
        eyebrow="Dashboard"
        title="Overview"
        description="The admin workspace is routed and styled. Phase 7 will replace these readiness cards with live stats and bot health from /api/admin/stats."
      />

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <article
            key={card.title}
            className="rounded-2xl border border-slate-200/60 bg-white p-5 shadow-sm transition hover:shadow-md"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-bold text-slate-500">{card.title}</p>
                <p className="mt-2 text-2xl font-black text-slate-950">{card.value}</p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent/10 text-accent">
                <card.icon className="h-5 w-5" />
              </div>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-slate-500">{card.text}</p>
          </article>
        ))}
      </div>

      <div className="mt-6 rounded-2xl border border-slate-200/60 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-black text-slate-950">Next admin build target</h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-500">
          Phase 7 adds real stats, products table, duplicate resolver, sync log feed,
          and category keyword management — without changing backend logic.
        </p>
      </div>
    </>
  );
}
