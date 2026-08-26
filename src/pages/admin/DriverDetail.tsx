import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../../firebase';
import { useAuth } from '../../contexts/AuthContext';
import { reviewDriver } from '../../services/drivers';
import type { DriverProfile } from '../../types/roles';

interface DriverDocuments {
  nationalIdImageUrl?: string;
  licenseImageUrl?: string;
  vehicleRegistrationImageUrl?: string;
  insuranceImageUrl?: string;
}

export default function DriverDetail() {
  const { uid } = useParams<{ uid: string }>();
  const navigate = useNavigate();
  const { profile: adminProfile } = useAuth();

  const [driver, setDriver] = useState<DriverProfile | null>(null);
  const [documents, setDocuments] = useState<DriverDocuments | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!uid) return;
    (async () => {
      setLoading(true);
      try {
        const [accountSnap, docsSnap] = await Promise.all([
          getDoc(doc(db, 'accounts', uid)),
          getDoc(doc(db, 'driver_documents', uid)),
        ]);
        if (accountSnap.exists()) setDriver(accountSnap.data() as DriverProfile);
        if (docsSnap.exists()) setDocuments(docsSnap.data() as DriverDocuments);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'فشل تحميل بيانات السائق');
      } finally {
        setLoading(false);
      }
    })();
  }, [uid]);

  async function handleDecision(decision: 'approved' | 'rejected' | 'suspended') {
    if (!uid || !adminProfile) return;
    if (decision !== 'approved' && !reason.trim()) {
      setError('لازم تكتب سبب الرفض أو الإيقاف');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await reviewDriver({
        driverUid: uid,
        decision,
        reviewedByUid: adminProfile.uid,
        reason: reason.trim() || undefined,
      });
      navigate('/admin/drivers');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'فشل تنفيذ القرار');
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return <div className="p-6 text-slate-500 text-sm">جاري التحميل...</div>;
  }

  if (!driver) {
    return <div className="p-6 text-red-600 text-sm">السائق مش موجود.</div>;
  }

  const docEntries: [string, string | undefined][] = [
    ['البطاقة الشخصية', documents?.nationalIdImageUrl],
    ['رخصة القيادة', documents?.licenseImageUrl],
    ['رخصة السيارة', documents?.vehicleRegistrationImageUrl],
    ['التأمين', documents?.insuranceImageUrl],
  ];

  return (
    <div className="p-6 max-w-3xl mx-auto" dir="rtl">
      <h1 className="text-xl font-bold text-slate-900 mb-1">{driver.name}</h1>
      <p className="text-sm text-slate-500 mb-6">
        {driver.phone} · {driver.city} · الحالة الحالية: {driver.status}
      </p>

      <section className="mb-6">
        <h2 className="text-sm font-semibold text-slate-700 mb-3">المستندات</h2>
        <div className="grid grid-cols-2 gap-3">
          {docEntries.map(([label, url]) => (
            <div key={label} className="border border-slate-200 rounded-lg p-3">
              <p className="text-xs text-slate-500 mb-2">{label}</p>
              {url ? (
                <img src={url} alt={label} className="rounded-md w-full h-32 object-cover" />
              ) : (
                <div className="h-32 rounded-md bg-slate-100 flex items-center justify-center text-xs text-slate-400">
                  لسه مرفوعش
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {error && (
        <div className="rounded-lg bg-red-50 text-red-700 p-3 mb-4 text-sm">{error}</div>
      )}

      <div className="mb-4">
        <label className="block text-sm text-slate-700 mb-1">
          سبب الرفض/الإيقاف (مطلوب لو مش موافقة)
        </label>
        <textarea
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          rows={2}
          className="w-full border border-slate-300 rounded-lg p-2 text-sm"
          placeholder="مثال: صورة الرخصة غير واضحة"
        />
      </div>

      <div className="flex gap-3">
        <button
          disabled={submitting}
          onClick={() => handleDecision('approved')}
          className="px-4 py-2 rounded-lg bg-emerald-600 text-white text-sm font-medium disabled:opacity-50"
        >
          موافقة
        </button>
        <button
          disabled={submitting}
          onClick={() => handleDecision('rejected')}
          className="px-4 py-2 rounded-lg bg-red-600 text-white text-sm font-medium disabled:opacity-50"
        >
          رفض
        </button>
        <button
          disabled={submitting}
          onClick={() => handleDecision('suspended')}
          className="px-4 py-2 rounded-lg bg-slate-600 text-white text-sm font-medium disabled:opacity-50"
        >
          إيقاف
        </button>
      </div>
    </div>
  );
}
