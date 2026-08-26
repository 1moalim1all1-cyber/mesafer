import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useRegisterAccount } from '../hooks/useRegisterAccount';

/**
 * Shown when someone is signed in to Firebase Auth but has no
 * accounts/{uid} doc yet (see AuthContext.needsOnboarding).
 * Rider registration is a one-step form here; driver registration is its
 * own multi-step flow (DriverRegistration -> DriverDocumentUpload) since
 * it needs a lot more data.
 */
export default function Onboarding() {
  const navigate = useNavigate();
  const { firebaseUser } = useAuth();
  const { register } = useRegisterAccount();

  async function registerAsRider() {
    if (!firebaseUser) return;
    await register({
      role: 'user',
      name: firebaseUser.email?.split('@')[0] ?? 'مستخدم',
      phone: '',
      country: 'EG',
      city: '',
      language: 'ar',
    });
    navigate('/');
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6" dir="rtl">
      <div className="w-full max-w-sm text-center">
        <h1 className="text-xl font-bold text-slate-900 mb-6">تحب تستخدم مسافر إزاي؟</h1>
        <div className="space-y-3">
          <button
            onClick={registerAsRider}
            className="w-full py-3 rounded-lg bg-slate-900 text-white text-sm font-medium"
          >
            راكب — أطلب مشاوير
          </button>
          <button
            onClick={() => navigate('/driver/register')}
            className="w-full py-3 rounded-lg border border-slate-300 text-slate-800 text-sm font-medium"
          >
            كابتن — أشتغل سواق
          </button>
        </div>
      </div>
    </div>
  );
}
