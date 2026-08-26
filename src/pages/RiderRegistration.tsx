import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useRegisterAccount } from '../hooks/useRegisterAccount';

const EGYPT_CITIES = ['القاهرة', 'الجيزة', 'الإسكندرية', 'المنصورة', 'أسوان'];
const SAUDI_CITIES = ['الرياض', 'جدة', 'الدمام', 'مكة المكرمة'];

export default function RiderRegistration() {
  const navigate = useNavigate();
  const { firebaseUser } = useAuth();
  const { register } = useRegisterAccount();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState<'EG' | 'SA'>('EG');
  const [city, setCity] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const cities = country === 'EG' ? EGYPT_CITIES : SAUDI_CITIES;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!firebaseUser) return;
    if (!name.trim()) return setError('اكتب اسمك');
    if (!/^\+?[0-9]{10,14}$/.test(phone.trim())) return setError('رقم الهاتف غير صحيح');
    if (!city) return setError('اختار المدينة');

    setSubmitting(true);
    setError(null);
    try {
      await register({
        role: 'user',
        name: name.trim(),
        phone: phone.trim(),
        country,
        city,
        language: 'ar',
      });
      navigate('/verify-phone');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'فشل التسجيل، حاول تاني');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="p-6 max-w-sm mx-auto" dir="rtl">
      <h1 className="text-xl font-bold text-slate-900 mb-1">بيانات الراكب</h1>
      <p className="text-sm text-slate-500 mb-6">هنحتاج نتأكد من رقمك بعد الخطوة دي.</p>

      <form onSubmit={handleSubmit} className="space-y-3">
        <input
          placeholder="الاسم بالكامل"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full border border-slate-300 rounded-lg p-2.5 text-sm"
        />
        <input
          placeholder="رقم الهاتف (+201234567890)"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          dir="ltr"
          className="w-full border border-slate-300 rounded-lg p-2.5 text-sm text-left"
        />
        <div className="grid grid-cols-2 gap-3">
          <select
            value={country}
            onChange={(e) => { setCountry(e.target.value as 'EG' | 'SA'); setCity(''); }}
            className="border border-slate-300 rounded-lg p-2.5 text-sm"
          >
            <option value="EG">مصر</option>
            <option value="SA">السعودية</option>
          </select>
          <select
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="border border-slate-300 rounded-lg p-2.5 text-sm"
          >
            <option value="">اختار المدينة</option>
            {cities.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        {error && <div className="rounded-lg bg-red-50 text-red-700 p-2.5 text-sm">{error}</div>}

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-3 rounded-lg bg-slate-900 text-white text-sm font-medium disabled:opacity-40"
        >
          {submitting ? 'جاري التسجيل...' : 'التالي: تحقق الرقم'}
        </button>
      </form>
    </div>
  );
}
