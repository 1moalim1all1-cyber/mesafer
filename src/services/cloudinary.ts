/**
 * Cloudinary unsigned upload — matches the free-tier approach already used
 * elsewhere in the project (no server/API secret needed client-side).
 *
 * Requires two env vars (see .env.example):
 *   VITE_CLOUDINARY_CLOUD_NAME
 *   VITE_CLOUDINARY_UPLOAD_PRESET   (must be an UNSIGNED preset in Cloudinary settings)
 */

const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME as string;
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET as string;

export type DriverDocKind =
  | 'nationalIdImageUrl'
  | 'licenseImageUrl'
  | 'vehicleRegistrationImageUrl'
  | 'insuranceImageUrl';

interface UploadResult {
  url: string;
  publicId: string;
}

export async function uploadDriverDocument(
  file: File,
  driverUid: string,
  kind: DriverDocKind
): Promise<UploadResult> {
  if (!CLOUD_NAME || !UPLOAD_PRESET) {
    throw new Error(
      'Cloudinary env vars missing — set VITE_CLOUDINARY_CLOUD_NAME and VITE_CLOUDINARY_UPLOAD_PRESET'
    );
  }

  const MAX_BYTES = 8 * 1024 * 1024; // 8MB — keep well under free-tier bandwidth limits
  if (file.size > MAX_BYTES) {
    throw new Error('الصورة كبيرة جدًا — الحد الأقصى 8 ميجا');
  }
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    throw new Error('الصيغة غير مدعومة — استخدم JPG أو PNG');
  }

  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', UPLOAD_PRESET);
  // Organize uploads per-driver so the Cloudinary media library stays sane.
  formData.append('folder', `mosafer/driver_documents/${driverUid}`);
  formData.append('public_id', kind);

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
    { method: 'POST', body: formData }
  );

  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`Cloudinary upload failed (${res.status}): ${body}`);
  }

  const data = await res.json();
  return { url: data.secure_url as string, publicId: data.public_id as string };
}
