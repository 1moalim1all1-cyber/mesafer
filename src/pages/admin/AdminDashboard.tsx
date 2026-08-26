import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchDashboardStats, type DashboardStats } from '../../services/adminStats';

interface StatCard {
  label: string;
  value: number;
  accent: string; // tailwind color class suffix
  href?: string;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  async function load() {
    setError(null);
    try {
      const data = await fetchDashboardStats();
      setStats(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'فشل تحميل الإحصائيات');
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleRefresh() {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }

  const cards: StatCard[] | null = stats && [
    { label: 'إجمالي المستخدمين', value: stats.totalUsers, accent: 'bg-sky-50 text-sky-700' },
    { label: 'إجمالي السائقين', value: stats.totalDrivers, accent: 'bg-indigo-50 text-indigo-700' },
    {
      label: 'سائقين بانتظار المراجعة',
      value: stats.driversPendingReview,
      accent: 'bg-amber-50 text-amber-700',
      href: '/admin/drivers',
    },
    { label: 'سائقين معتمدين', value: stats.approvedDrivers, accent: 'bg-emerald-50 text-emerald-700' },
    { label: 'رحلات نشطة الآن', value: stats.activeTripsNow, accent: 'bg-cyan-50 text-cyan-700' },
    { label: 'رحلات مكتملة اليوم', value: stats.completedTripsToday, accent: 'bg-teal-50 text-teal-700' },
    { label: 'رحلات ملغية اليوم', value: stats.cancelledTripsToday, accent: 'bg-rose-50 text-rose-700' },
  ];

  return (
    <div className="p-6 max-w-5xl mx-auto" dir="rtl">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold text-slate-900">نظرة عامة</h1>
        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="text-sm px-3 py-1.5 rounded-lg border border-slate-300 text-slate-700 disabled:opacity-50"
        >
          {refreshing ? 'جاري التحديث...' : 'تحديث'}
        </button>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 text-red-700 p-4 mb-4 text-sm">
          {error}
          <button onClick={load} className="underline mr-2">حاول تاني</button>
        </div>
      )}

      {/* Loading state */}
      {!stats && !error && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Array.from({ length: 7 }).map((_, i) => (
            <div key={i} className="h-24 rounded-xl bg-slate-100 animate-pulse" />
          ))}
        </div>
      )}

      {/* Data state */}
      {cards && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {cards.map((card) => {
            const content = (
              <div className={`rounded-xl p-4 ${card.accent}`}>
                <p className="text-2xl font-bold">{card.value.toLocaleString('ar-EG')}</p>
                <p className="text-sm mt-1">{card.label}</p>
              </div>
            );
            return card.href ? (
              <Link key={card.label} to={card.href} className="hover:opacity-90 transition-opacity">
                {content}
              </Link>
            ) : (
              <div key={card.label}>{content}</div>
            );
          })}
        </div>
      )}

      {/* Empty state — no users/drivers/trips at all yet (fresh project) */}
      {stats &&
        stats.totalUsers === 0 &&
        stats.totalDrivers === 0 &&
        stats.activeTripsNow === 0 && (
          <p className="text-center text-sm text-slate-500 mt-10">
            لسه مفيش بيانات حقيقية — الأرقام هتظهر أول ما مستخدمين وسائقين يسجّلوا فعليًا.
          </p>
        )}
    </div>
  );
}
