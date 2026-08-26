import { useEffect, useState, type FormEvent } from 'react';
import {
  watchPricingConfigs,
  upsertPricingConfig,
  deletePricingConfig,
} from '../../services/pricing';
import type { PricingConfig, VehicleType } from '../../types/pricing';

const VEHICLE_TYPES: { value: VehicleType; label: string }[] = [
  { value: 'economy', label: 'اقتصادي' },
  { value: 'comfort', label: 'مريح' },
  { value: 'business', label: 'بزنس' },
  { value: 'suv', label: 'SUV' },
  { value: 'taxi', label: 'تاكسي' },
  { value: 'motorbike', label: 'موتوسيكل' },
];

const EMPTY_FORM = {
  country: 'EG' as 'EG' | 'SA',
  city: '',
  vehicleType: 'economy' as VehicleType,
  currency: 'EGP' as 'EGP' | 'SAR',
  baseFare: 0,
  perKm: 0,
  perMinute: 0,
  minimumFare: 0,
  commissionPct: 15,
  peakMultiplier: 1,
  isActive: true,
};

export default function PricingSettings() {
  const [configs, setConfigs] = useState<PricingConfig[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const unsub = watchPricingConfigs(setConfigs, (err) => setError(err.message));
    return unsub;
  }, []);

  function startEdit(config: PricingConfig) {
    setEditingId(config.id);
    setForm({
      country: config.country,
      city: config.city,
      vehicleType: config.vehicleType,
      currency: config.currency,
      baseFare: config.baseFare,
      perKm: config.perKm,
      perMinute: config.perMinute,
      minimumFare: config.minimumFare,
      commissionPct: config.commissionPct,
      peakMultiplier: config.peakMultiplier,
      isActive: config.isActive,
    });
  }

  function resetForm() {
    setEditingId(null);
    setForm(EMPTY_FORM);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!form.city.trim()) {
      setError('اكتب اسم المدينة');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await upsertPricingConfig({ ...form, city: form.city.trim() });
      resetForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'فشل الحفظ');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('متأكد إنك عايز تمسح إعداد التسعير ده؟')) return;
    try {
      await deletePricingConfig(id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'فشل الحذف');
    }
  }

  return (
    <div className="p-6 max-w-4xl mx-auto" dir="rtl">
      <h1 className="text-xl font-bold text-slate-900 mb-6">إعدادات التسعير</h1>

      {error && (
        <div className="rounded-lg bg-red-50 text-red-700 p-3 mb-4 text-sm">{error}</div>
      )}

      <form onSubmit={handleSubmit} className="border border-slate-200 rounded-xl p-4 mb-8 space-y-3">
        <p className="text-sm font-semibold text-slate-700">
          {editingId ? 'تعديل إعداد تسعير' : 'إضافة إعداد تسعير جديد'}
        </p>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          <select
            value={form.country}
            onChange={(e) => setForm((f) => ({ ...f, country: e.target.value as 'EG' | 'SA', currency: e.target.value === 'EG' ? 'EGP' : 'SAR' }))}
            className="border border-slate-300 rounded-lg p-2 text-sm"
          >
            <option value="EG">مصر (EGP)</option>
            <option value="SA">السعودية (SAR)</option>
          </select>

          <input
            placeholder="المدينة"
            value={form.city}
            onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))}
            className="border border-slate-300 rounded-lg p-2 text-sm"
          />

          <select
            value={form.vehicleType}
            onChange={(e) => setForm((f) => ({ ...f, vehicleType: e.target.value as VehicleType }))}
            className="border border-slate-300 rounded-lg p-2 text-sm"
          >
            {VEHICLE_TYPES.map((v) => (
              <option key={v.value} value={v.value}>{v.label}</option>
            ))}
          </select>

          {[
            ['baseFare', 'أجرة أساسية'],
            ['perKm', 'سعر الكيلومتر'],
            ['perMinute', 'سعر الدقيقة'],
            ['minimumFare', 'الحد الأدنى'],
            ['commissionPct', 'عمولة المنصة %'],
            ['peakMultiplier', 'مضاعف وقت الذروة'],
          ].map(([key, label]) => (
            <div key={key}>
              <label className="block text-xs text-slate-500 mb-1">{label}</label>
              <input
                type="number"
                step="0.1"
                value={form[key as keyof typeof form] as number}
                onChange={(e) =>
                  setForm((f) => ({ ...f, [key]: parseFloat(e.target.value) || 0 }))
                }
                className="w-full border border-slate-300 rounded-lg p-2 text-sm"
              />
            </div>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="isActive"
            checked={form.isActive}
            onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))}
          />
          <label htmlFor="isActive" className="text-sm text-slate-700">مفعّل</label>
        </div>

        <div className="flex gap-2">
          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-medium disabled:opacity-50"
          >
            {saving ? 'جاري الحفظ...' : editingId ? 'حفظ التعديل' : 'إضافة'}
          </button>
          {editingId && (
            <button type="button" onClick={resetForm} className="px-4 py-2 rounded-lg border border-slate-300 text-sm">
              إلغاء
            </button>
          )}
        </div>
      </form>

      {configs === null && (
        <div className="space-y-2">
          {[1, 2, 3].map((i) => <div key={i} className="h-12 rounded-lg bg-slate-100 animate-pulse" />)}
        </div>
      )}

      {configs !== null && configs.length === 0 && (
        <p className="text-center text-sm text-slate-500 py-8">
          مفيش إعدادات تسعير لسه — ضيف أول واحدة بالفورم فوق.
        </p>
      )}

      {configs !== null && configs.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="text-right text-slate-500 border-b border-slate-200">
                <th className="py-2">الدولة/المدينة</th>
                <th className="py-2">نوع السيارة</th>
                <th className="py-2">الأساسية</th>
                <th className="py-2">كم/دقيقة</th>
                <th className="py-2">الحد الأدنى</th>
                <th className="py-2">العمولة</th>
                <th className="py-2">الحالة</th>
                <th className="py-2"></th>
              </tr>
            </thead>
            <tbody>
              {configs.map((c) => (
                <tr key={c.id} className="border-b border-slate-100">
                  <td className="py-2">{c.country} · {c.city}</td>
                  <td className="py-2">{VEHICLE_TYPES.find((v) => v.value === c.vehicleType)?.label}</td>
                  <td className="py-2">{c.baseFare} {c.currency}</td>
                  <td className="py-2">{c.perKm}/{c.perMinute}</td>
                  <td className="py-2">{c.minimumFare} {c.currency}</td>
                  <td className="py-2">{c.commissionPct}%</td>
                  <td className="py-2">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${c.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                      {c.isActive ? 'مفعّل' : 'موقف'}
                    </span>
                  </td>
                  <td className="py-2 flex gap-2">
                    <button onClick={() => startEdit(c)} className="text-sky-600 text-xs">تعديل</button>
                    <button onClick={() => handleDelete(c.id)} className="text-red-600 text-xs">حذف</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
