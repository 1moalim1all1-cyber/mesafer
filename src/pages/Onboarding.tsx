import { useNavigate } from 'react-router-dom';

/**
 * Shown when someone is signed in to Firebase Auth but has no
 * accounts/{uid} doc yet (see AuthContext.needsOnboarding).
 * Just a role picker — actual registration happens in RiderRegistration
 * or DriverRegistration, both of which end at /verify-phone.
 */
export default function Onboarding() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center p-6" dir="rtl">
      <div className="w-full max-w-sm text-center">
        <h1 className="text-xl font-bold text-slate-900 mb-6">تحب تستخدم مسافر إزاي؟</h1>
        <div className="space-y-3">
          <button
            onClick={() => navigate('/rider/register')}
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
