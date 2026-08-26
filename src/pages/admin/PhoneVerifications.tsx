import { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import {
  watchPendingVerifications,
  reviewPhoneVerification,
} from '../../services/phoneVerification';
import type { PhoneVerificationRequest } from '../../types/roles';

export default function PhoneVerifications() {
  const { profile } = useAuth();
  const [requests, setRequests] = useState<PhoneVerificationRequest[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    const unsub = watchPendingVerifications(setRequests, (err) => setError(err.message));
    return unsub;
  }, []);

  async function handleDecision(req: PhoneVerificationRequest, decision: 'verified' | 'rejected') {
    if (!profile) return;
    setBusyId(req.id);
    setError(null);
    try {
      await reviewPhoneVerification(req.id, req.uid, decision, profile.uid);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'فشل تنفيذ القرار');
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="p-6 max-w-2xl mx-auto" dir="rtl">
      <h1 className="text-xl font-bold text-slate-900 mb-1">تحقق أرقام الموبايل</h1>
      <p className="text-sm text-slate-500 mb-6">
        افتح واتساب الأعمال، دوّر على رسالة فيها نفس الاسم والرقم والكود اللي تحت، وبعدين قرّر.
      </p>

      {error && (
        <div className="rounded-lg bg-red-50 text-red-700 p-3 mb-4 text-sm">{error}</div>
      )}

      {requests === null && (
        <div className="space-y-2">
          {[1, 2].map((i) => <div key={i} className="h-20 rounded-lg bg-slate-100 animate-pulse" />)}
        </div>
      )}

      {requests !== null && requests.length === 0 && (
        <p className="text-center text-sm text-slate-500 py-10">
          مفيش طلبات تحقق مستنية دلوقتي.
        </p>
      )}

      {requests !== null && requests.length > 0 && (
        <ul className="space-y-3">
          {requests.map((req) => (
            <li key={req.id} className="border border-slate-200 rounded-xl p-4">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="font-medium text-slate-900">{req.name}</p>
                  <p className="text-sm text-slate-500" dir="ltr">{req.phone}</p>
                </div>
                <p className="text-lg font-bold tracking-widest text-slate-900" dir="ltr">
                  {req.code}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  disabled={busyId === req.id}
                  onClick={() => handleDecision(req, 'verified')}
                  className="flex-1 py-2 rounded-lg bg-emerald-600 text-white text-sm font-medium disabled:opacity-50"
                >
                  الكود مطابق — تفعيل
                </button>
                <button
                  disabled={busyId === req.id}
                  onClick={() => handleDecision(req, 'rejected')}
                  className="flex-1 py-2 rounded-lg bg-red-600 text-white text-sm font-medium disabled:opacity-50"
                >
                  مش مطابق
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
