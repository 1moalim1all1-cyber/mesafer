import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import type { DriverProfile } from '../types/roles';

const STATUS_COPY: Record<string, { title: string; body: string; tone: string }> = {
  pending: {
    title: 'محتاج تكمل بيانات التسجيل',
    body: 'يبدو إن التسجيل لسه مش مكتمل. كمّل رفع المستندات عشان نقدر نراجع طلبك.',
    tone: 'bg-amber-50 text-amber-800',
  },
  under_review: {
    title: 'طلبك قيد المراجعة',
    body: 'استلمنا مستنداتك وفريقنا بيراجعها دلوقتي. هتوصلك رسالة أول ما يتم اعتماد حسابك.',
    tone: 'bg-sky-50 text-sky-800',
  },
  approved: {
    title: 'مبروك، تم اعتماد حسابك!',
    body: 'تقدر دلوقتي تفتح تطبيق الكابتن وتبدأ تشتغل.',
    tone: 'bg-emerald-50 text-emerald-800',
  },
  rejected: {
    title: 'للأسف تم رفض طلبك',
    body: 'راجع سبب الرفض اللي وصلك وتقدر تعيد رفع المستندات الصحيحة لو حابب تحاول تاني.',
    tone: 'bg-red-50 text-red-800',
  },
  suspended: {
    title: 'حسابك موقوف مؤقتًا',
    body: 'تواصل مع الدعم الفني عشان تعرف تفاصيل أكتر عن سبب الإيقاف.',
    tone: 'bg-slate-100 text-slate-800',
  },
};

export default function DriverPendingApproval() {
  const { profile } = useAuth();
  const navigate = useNavigate();

  const driver = profile?.role === 'driver' ? (profile as DriverProfile) : null;
  const status = driver?.status ?? 'pending';
  const copy = STATUS_COPY[status] ?? STATUS_COPY.pending;

  return (
    <div className="p-6 max-w-md mx-auto text-center" dir="rtl">
      <div className={`rounded-2xl p-6 ${copy.tone}`}>
        <h1 className="text-lg font-bold mb-2">{copy.title}</h1>
        <p className="text-sm leading-relaxed">{copy.body}</p>
      </div>

      {status === 'pending' && (
        <button
          onClick={() => navigate('/driver/documents')}
          className="mt-6 px-5 py-2.5 rounded-lg bg-slate-900 text-white text-sm font-medium"
        >
          كمّل رفع المستندات
        </button>
      )}

      {status === 'approved' && (
        <button
          onClick={() => navigate('/driver/home')}
          className="mt-6 px-5 py-2.5 rounded-lg bg-slate-900 text-white text-sm font-medium"
        >
          افتح تطبيق الكابتن
        </button>
      )}
    </div>
  );
}
