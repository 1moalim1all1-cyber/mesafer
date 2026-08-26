import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { watchDriversByStatus } from '../../services/drivers';
import type { DriverProfile } from '../../types/roles';

const STATUS_LABEL_AR: Record<string, string> = {
  pending: 'بانتظار المراجعة',
  under_review: 'قيد المراجعة',
};

export default function DriverApprovals() {
  const [drivers, setDrivers] = useState<DriverProfile[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsub = watchDriversByStatus(
      ['pending', 'under_review'],
      setDrivers,
      (err) => setError(err.message)
    );
    return unsub;
  }, []);

  return (
    <div className="p-6 max-w-4xl mx-auto" dir="rtl">
      <h1 className="text-xl font-bold mb-4 text-slate-900">
        مراجعة طلبات السائقين
      </h1>

      {error && (
        <div className="rounded-lg bg-red-50 text-red-700 p-4 mb-4 text-sm">
          حصل خطأ أثناء تحميل الطلبات: {error}
        </div>
      )}

      {/* Loading state */}
      {drivers === null && !error && (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-16 rounded-lg bg-slate-100 animate-pulse" />
          ))}
        </div>
      )}

      {/* Empty state */}
      {drivers !== null && drivers.length === 0 && (
        <div className="text-center py-16 text-slate-500">
          <p className="text-sm">مفيش طلبات سائقين محتاجة مراجعة دلوقتي.</p>
        </div>
      )}

      {/* Data state */}
      {drivers !== null && drivers.length > 0 && (
        <ul className="divide-y divide-slate-200 bg-white rounded-lg border border-slate-200">
          {drivers.map((driver) => (
            <li key={driver.uid}>
              <Link
                to={`/admin/drivers/${driver.uid}`}
                className="flex items-center justify-between p-4 hover:bg-slate-50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  {driver.photoUrl ? (
                    <img
                      src={driver.photoUrl}
                      alt={driver.name}
                      className="w-10 h-10 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-slate-200" />
                  )}
                  <div>
                    <p className="font-medium text-slate-900">{driver.name}</p>
                    <p className="text-sm text-slate-500">{driver.phone} · {driver.city}</p>
                  </div>
                </div>
                <span className="text-xs px-2 py-1 rounded-full bg-amber-100 text-amber-800">
                  {STATUS_LABEL_AR[driver.status] ?? driver.status}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
