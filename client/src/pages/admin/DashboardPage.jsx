import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AdminPageHeader from '@/components/admin/AdminPageHeader.jsx';
import StatsCard from '@/components/admin/StatsCard.jsx';
import { getStats, getSyncStatus } from '@/services/admin.api.js';
import {
  CheckCircle2,
  Clock,
  Copy,
  Package,
  Tag,
  TrendingUp,
} from 'lucide-react';

function timeAgo(dateString) {
  if (!dateString) return 'never';
  const diff = Date.now() - new Date(dateString).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hr ago`;
  return `${Math.floor(hours / 24)} days ago`;
}

function StatsSkeleton() {
  return (
    <div className="rounded-2xl border border-slate-200/60 bg-white p-5 shadow-sm">
      <div className="h-4 w-24 skeleton" />
      <div className="mt-3 h-8 w-16 skeleton" />
    </div>
  );
}

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [syncStatus, setSyncStatus] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.title = 'Dashboard — ShopSync Admin';
    Promise.all([getStats(), getSyncStatus()])
      .then(([statsRes, syncRes]) => {
        setStats(statsRes.data.data);
        setSyncStatus(syncRes.data.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <AdminPageHeader
        eyebrow="Dashboard"
        title="Overview"
        description={
          syncStatus
            ? `Bot ${syncStatus.botStatus === 'online' ? 'Online' : 'Offline'} · Last sync: ${timeAgo(syncStatus.lastSyncAt)}`
            : 'Loading sync status…'
        }
      />

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {loading ? (
          Array.from({ length: 6 }).map((_, i) => <StatsSkeleton key={i} />)
        ) : (
          <>
            <StatsCard
              title="Total Products"
              value={stats?.totalProducts ?? 0}
              icon={Package}
              description="All products in catalog"
            />
            <StatsCard
              title="Live"
              value={stats?.liveProducts ?? 0}
              icon={CheckCircle2}
              colorVariant="green"
              description="Visible on storefront"
            />
            <StatsCard
              title="Pending Review"
              value={stats?.pendingReview ?? 0}
              icon={Clock}
              colorVariant="amber"
              description="Awaiting admin action"
            />
            <StatsCard
              title="Duplicates Pending"
              value={stats?.pendingDuplicates ?? 0}
              icon={Copy}
              colorVariant={stats?.pendingDuplicates > 0 ? 'red' : 'default'}
              description="Need resolution"
            />
            <StatsCard
              title="New Today"
              value={stats?.newToday ?? 0}
              icon={TrendingUp}
              description="Synced in the last 24h"
            />
            <StatsCard
              title="Unmatched Categories"
              value={stats?.unmatchedCategories ?? 0}
              icon={Tag}
              colorVariant={stats?.unmatchedCategories > 0 ? 'amber' : 'default'}
              description="Products in Uncategorized"
            />
          </>
        )}
      </div>

      {!loading && (stats?.pendingReview ?? 0) > 0 && (
        <div className="mt-4">
          <Link
            to="/admin/products?status=pending_review"
            className="inline-flex text-sm font-bold text-accent hover:underline"
          >
            Review {stats.pendingReview} pending product{stats.pendingReview === 1 ? '' : 's'} →
          </Link>
        </div>
      )}
    </>
  );
}
