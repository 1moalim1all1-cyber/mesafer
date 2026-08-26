import { useState, type ChangeEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { uploadDriverDocument, type DriverDocKind } from '../services/cloudinary';
import { saveDriverDocumentUrl, markDriverUnderReview } from '../services/driverDocuments';

const REQUIRED_DOCS: { kind: DriverDocKind; label: string }[] = [
  { kind: 'nationalIdImageUrl', label: 'البطاقة الشخصية' },
  { kind: 'licenseImageUrl', label: 'رخصة القيادة' },
  { kind: 'vehicleRegistrationImageUrl', label: 'رخصة السيارة' },
  { kind: 'insuranceImageUrl', label: 'التأمين' },
];

type DocState = {
  status: 'idle' | 'uploading' | 'done' | 'error';
  url?: string;
  error?: string;
};

export default function DriverDocumentUpload() {
  const { firebaseUser } = useAuth();
  const navigate = useNavigate();

  const [docs, setDocs] = useState<Record<DriverDocKind, DocState>>({
    nationalIdImageUrl: { status: 'idle' },
    licenseImageUrl: { status: 'idle' },
    vehicleRegistrationImageUrl: { status: 'idle' },
    insuranceImageUrl: { status: 'idle' },
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const allUploaded = REQUIRED_DOCS.every((d) => docs[d.kind].status === 'done');

  async function handleFileChange(kind: DriverDocKind, e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !firebaseUser) return;

    setDocs((prev) => ({ ...prev, [kind]: { status: 'uploading' } }));
    try {
      const { url } = await uploadDriverDocument(file, firebaseUser.uid, kind);
      await saveDriverDocumentUrl(firebaseUser.uid, kind, url);
      setDocs((prev) => ({ ...prev, [kind]: { status: 'done', url } }));
    } catch (err) {
      setDocs((prev) => ({
        ...prev,
        [kind]: { status: 'error', error: err instanceof Error ? err.message : 'فشل الرفع' },
      }));
    } finally {
      e.target.value = ''; // allow re-selecting the same file to retry
    }
  }

  async function handleSubmitForReview() {
    if (!firebaseUser || !allUploaded) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      await markDriverUnderReview(firebaseUser.uid);
      navigate('/driver/pending-approval');
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'فشل الإرسال للمراجعة');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="p-6 max-w-lg mx-auto" dir="rtl">
      <h1 className="text-xl font-bold text-slate-900 mb-1">مستندات التسجيل</h1>
      <p className="text-sm text-slate-500 mb-6">
        ارفع صورة واضحة لكل مستند (JPG أو PNG، أقل من 8 ميجا).
      </p>

      <div className="space-y-4">
        {REQUIRED_DOCS.map(({ kind, label }) => {
          const state = docs[kind];
          return (
            <div key={kind} className="border border-slate-200 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-slate-800">{label}</span>
                {state.status === 'done' && (
                  <span className="text-xs text-emerald-600 font-medium">تم الرفع ✓</span>
                )}
                {state.status === 'uploading' && (
                  <span className="text-xs text-slate-500">جاري الرفع...</span>
                )}
              </div>

              {state.status === 'done' && state.url ? (
                <img src={state.url} alt={label} className="h-28 rounded-md object-cover" />
              ) : (
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  disabled={state.status === 'uploading'}
                  onChange={(e) => handleFileChange(kind, e)}
                  className="text-sm text-slate-600"
                />
              )}

              {state.status === 'error' && (
                <p className="text-xs text-red-600 mt-2">{state.error}</p>
              )}
            </div>
          );
        })}
      </div>

      {submitError && (
        <div className="rounded-lg bg-red-50 text-red-700 p-3 mt-4 text-sm">{submitError}</div>
      )}

      <button
        disabled={!allUploaded || submitting}
        onClick={handleSubmitForReview}
        className="w-full mt-6 py-3 rounded-lg bg-slate-900 text-white text-sm font-medium disabled:opacity-40"
      >
        {submitting ? 'جاري الإرسال...' : 'إرسال للمراجعة'}
      </button>
    </div>
  );
}
