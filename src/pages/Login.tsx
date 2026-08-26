import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
} from 'firebase/auth';
import { auth } from '../firebase';

/**
 * TEST-ONLY auth screen: email/password via Firebase Auth.
 * The real product needs phone + OTP (per the original spec) — that needs
 * an SMS provider decision (Firebase Phone Auth needs Blaze; a third-party
 * OTP provider is the free-tier-compatible alternative) which is a
 * deliberate choice to make later, not something to guess silently here.
 * This screen exists so you can test the RBAC/approval flow end-to-end
 * right now without that decision blocking you.
 */
export default function Login() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      if (mode === 'signup') {
        await createUserWithEmailAndPassword(auth, email, password);
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
      navigate('/onboarding');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'حصل خطأ، حاول تاني');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6" dir="rtl">
      <div className="w-full max-w-sm">
        <h1 className="text-2xl font-bold text-slate-900 mb-1">مسافر</h1>
        <p className="text-sm text-slate-500 mb-6">
          {mode === 'signin' ? 'تسجيل الدخول' : 'حساب جديد'} (تجريبي بالإيميل — التسجيل
          الحقيقي بالـ OTP هيتضاف لاحقًا)
        </p>

        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            type="email"
            placeholder="البريد الإلكتروني"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            dir="ltr"
            className="w-full border border-slate-300 rounded-lg p-2.5 text-sm text-left"
            required
          />
          <input
            type="password"
            placeholder="كلمة المرور"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            dir="ltr"
            className="w-full border border-slate-300 rounded-lg p-2.5 text-sm text-left"
            required
            minLength={6}
          />

          {error && (
            <div className="rounded-lg bg-red-50 text-red-700 p-2.5 text-sm">{error}</div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 rounded-lg bg-slate-900 text-white text-sm font-medium disabled:opacity-50"
          >
            {submitting ? 'جاري...' : mode === 'signin' ? 'دخول' : 'إنشاء حساب'}
          </button>
        </form>

        <button
          onClick={() => setMode((m) => (m === 'signin' ? 'signup' : 'signin'))}
          className="w-full text-center text-sm text-slate-500 mt-4 underline"
        >
          {mode === 'signin' ? 'مش عندك حساب؟ سجّل واحد' : 'عندك حساب؟ سجّل دخول'}
        </button>
      </div>
    </div>
  );
}
