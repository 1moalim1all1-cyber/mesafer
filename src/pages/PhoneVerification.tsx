import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
  createPhoneVerificationRequest,
  watchMyLatestVerification,
  buildWhatsAppVerifyLink,
} from '../services/phoneVerification';
import type { PhoneVerificationRequest } from '../types/roles';

const STATUS_COPY: Record<string, { title: string; body: string; tone: string }> = {
  pending_whatsapp: {
    title: 'مستنّيين رسالتك على واتساب',
    body: 'بعد ما تبعت الرسالة، فريقنا هيراجعها ويفعّل رقمك — عادة خلال وقت قصير.',
    tone: 'bg-amber-50 text-amber-800',
  },
  verified: {
    title: 'تم التحقق من رقمك ✓',
    body: 'رقمك اتفعّل بنجاح.',
    tone: 'bg-emerald-50 text-emerald-800',
  },
  rejected: {
    title: 'الكود مطابقش',
    body: 'جرّب تاني — اتأكد إنك بعتت نفس الكود الظاهر تحت من نفس رقمك.',
    tone: 'bg-red-50 text-red-800',
  },
};

interface PhoneVerificationProps {
  /** where to go once phoneVerified flips to true */
  onVerified?: () => void;
}

export default function PhoneVerification({ onVerified }: PhoneVerificationProps) {
  const { firebaseUser, profile } = useAuth();
  const navigate = useNavigate();

  const [request, setRequest] = useState<PhoneVerificationRequest | null | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    if (!firebaseUser) return;
    const unsub = watchMyLatestVerification(firebaseUser.uid, setRequest, (err) =>
      setError(err.message)
    );
    return unsub;
  }, [firebaseUser]);

  useEffect(() => {
    if (request?.status === 'verified') onVerified?.();
  }, [request?.status, onVerified]);

  async function handleStart() {
    if (!firebaseUser || !profile) return;
    setCreating(true);
    setError(null);
    try {
      const { whatsappUrl } = await createPhoneVerificationRequest(
        firebaseUser.uid,
        profile.name,
        profile.phone
      );
      window.open(whatsappUrl, '_blank');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'فشل إنشاء طلب التحقق');
    } finally {
      setCreating(false);
    }
  }

  function reopenWhatsApp() {
    if (!request) return;
    window.open(buildWhatsAppVerifyLink(request.name, request.phone, request.code), '_blank');
  }

  return (
    <div className="p-6 max-w-sm mx-auto text-center" dir="rtl">
      <h1 className="text-xl font-bold text-slate-900 mb-1">تحقق من رقمك</h1>
      <p className="text-sm text-slate-500 mb-6">
        عشان نتأكد إن الرقم بتاعك، هنفتحلك واتساب برسالة جاهزة فيها كود — بس تبعتها.
      </p>

      {error && (
        <div className="rounded-lg bg-red-50 text-red-700 p-3 mb-4 text-sm">{error}</div>
      )}

      {/* No request yet — show start button */}
      {request === null && (
        <button
          onClick={handleStart}
          disabled={creating}
          className="w-full py-3 rounded-lg bg-emerald-600 text-white text-sm font-medium disabled:opacity-50"
        >
          {creating ? 'جاري التجهيز...' : 'افتح واتساب وابعت الكود'}
        </button>
      )}

      {/* Loading initial state */}
      {request === undefined && (
        <div className="h-24 rounded-xl bg-slate-100 animate-pulse" />
      )}

      {/* Has a request — show status + code + resend */}
      {request && (
        <div>
          <div className={`rounded-2xl p-5 mb-4 ${STATUS_COPY[request.status].tone}`}>
            <p className="font-bold mb-1">{STATUS_COPY[request.status].title}</p>
            <p className="text-sm">{STATUS_COPY[request.status].body}</p>
          </div>

          {request.status !== 'verified' && (
            <>
              <p className="text-xs text-slate-500 mb-2">الكود اللي المفروض تبعته:</p>
              <p className="text-2xl font-bold tracking-widest text-slate-900 mb-4" dir="ltr">
                {request.code}
              </p>
              <button
                onClick={reopenWhatsApp}
                className="w-full py-2.5 rounded-lg border border-emerald-600 text-emerald-700 text-sm font-medium"
              >
                افتح واتساب تاني
              </button>
            </>
          )}

          {request.status === 'verified' && (
            <button
              onClick={() => (onVerified ? onVerified() : navigate('/'))}
              className="w-full py-2.5 rounded-lg bg-slate-900 text-white text-sm font-medium"
            >
              كمّل
            </button>
          )}
        </div>
      )}
    </div>
  );
}
