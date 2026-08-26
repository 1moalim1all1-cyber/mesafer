import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useRegisterAccount } from '../hooks/useRegisterAccount';
import { useAuth } from '../contexts/AuthContext';

const EGYPT_CITIES = ['القاهرة', 'الجيزة', 'الإسكندرية', 'المنصورة', 'أسوان'];
const SAUDI_CITIES = ['الرياض', 'جدة', 'الدمام', 'مكة المكرمة'];

interface FormState {
  name: string;
  phone: string;
  nationalId: string;
  licenseNumber: string;
  country: 'EG' | 'SA';
  city: string;
}

const EMPTY: FormState = {
  name: '',
  phone: '',
  nationalId: '',
  licenseNumber: '',
  country: 'EG',
  city: '',
};

function validate(form: FormState): string | null {
  if (!form.name.trim()) return 'اكتب الاسم بالكامل';
  if (!/^\+?[0-9]{10,14}$/.test(form.phone.trim())) return 'رقم الهاتف غير صحيح';
  if (!form.nationalId.trim()) return 'اكتب رقم البطاقة الشخصية';
  if (!form.licenseNumber.trim()) return 'اكتب رقم رخصة القيادة';
  if (!form.city) return 'اختار المدينة';
  return null;
}

export default function DriverRegistration() {
  const navigate = useNavigate();
  const { firebaseUser } = useAuth();
  const { register } = useRegisterAccount();

  const [form, setForm] = useState<FormState>(EMPTY);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cities = form.country === 'EG' ? EGYPT_CITIES : SAUDI_CITIES;

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value, ...(key === 'country' ? { city: '' } : {}) }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!firebaseUser) {
      setError('لازم تسجّل الدخول الأول');
      return;
    }
    const validationError = validate(form);
    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      await register({
        role: 'driver',
        name: form.name.trim(),
        phone: form.phone.trim(),
        nationalId: form.nationalId.trim(),
        licenseNumber: form.licenseNumber.trim(),
        country: form.country,
        city: form.city,
        language: 'ar',
        isOnline: false,
        commissionPct: 0, // resolved server-side from settings once approved
      });
      navigate('/driver/documents');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'فشل التسجيل، حاول تاني');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="p-6 max-w-lg mx-auto" dir="rtl">
      <h1 className="text-xl font-bold text-slate-900 mb-1">تسجيل كابتن جديد</h1>
      <p className="text-sm text-slate-500 mb-6">
        بعد التسجيل هتحتاج ترفع مستنداتك عشان نراجع طلبك.
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm text-slate-700 mb-1">الاسم بالكامل</label>
          <input
            value={form.name}
            onChange={(e) => update('name', e.target.value)}
            className="w-full border border-slate-300 rounded-lg p-2 text-sm"
          />
        </div>

        <div>
          <label className="block text-sm text-slate-700 mb-1">رقم الهاتف</label>
          <input
            value={form.phone}
            onChange={(e) => update('phone', e.target.value)}
            placeholder="+201234567890"
            dir="ltr"
            className="w-full border border-slate-300 rounded-lg p-2 text-sm text-left"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm text-slate-700 mb-1">الدولة</label>
            <select
              value={form.country}
              onChange={(e) => update('country', e.target.value as 'EG' | 'SA')}
              className="w-full border border-slate-300 rounded-lg p-2 text-sm"
            >
              <option value="EG">مصر</option>
              <option value="SA">السعودية</option>
            </select>
          </div>
          <div>
            <label className="block text-sm text-slate-700 mb-1">المدينة</label>
            <select
              value={form.city}
              onChange={(e) => update('city', e.target.value)}
              className="w-full border border-slate-300 rounded-lg p-2 text-sm"
            >
              <option value="">اختار المدينة</option>
              {cities.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm text-slate-700 mb-1">رقم البطاقة الشخصية</label>
          <input
            value={form.nationalId}
            onChange={(e) => update('nationalId', e.target.value)}
            dir="ltr"
            className="w-full border border-slate-300 rounded-lg p-2 text-sm text-left"
          />
        </div>

        <div>
          <label className="block text-sm text-slate-700 mb-1">رقم رخصة القيادة</label>
          <input
            value={form.licenseNumber}
            onChange={(e) => update('licenseNumber', e.target.value)}
            dir="ltr"
            className="w-full border border-slate-300 rounded-lg p-2 text-sm text-left"
          />
        </div>

        {error && (
          <div className="rounded-lg bg-red-50 text-red-700 p-3 text-sm">{error}</div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-3 rounded-lg bg-slate-900 text-white text-sm font-medium disabled:opacity-40"
        >
          {submitting ? 'جاري التسجيل...' : 'التالي: رفع المستندات'}
        </button>
      </form>
    </div>
  );
}
