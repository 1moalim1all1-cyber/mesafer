import {
  collection,
  doc,
  setDoc,
  updateDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  serverTimestamp,
  type Unsubscribe,
} from 'firebase/firestore';
import { db } from '../firebase';
import type { PhoneVerificationRequest, PhoneVerificationStatus } from '../types/roles';

/**
 * The business's own WhatsApp number that verification codes get sent TO.
 * Must be in international format with no leading + or spaces (wa.me format).
 * e.g. VITE_WHATSAPP_BUSINESS_NUMBER=201234567890
 */
const BUSINESS_WHATSAPP_NUMBER = import.meta.env.VITE_WHATSAPP_BUSINESS_NUMBER as string;

function generateCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export function buildWhatsAppVerifyLink(name: string, phone: string, code: string): string {
  if (!BUSINESS_WHATSAPP_NUMBER) {
    throw new Error(
      'VITE_WHATSAPP_BUSINESS_NUMBER غير مضبوط — ضيفه في .env برقم واتساب العمل بصيغة دولية بدون +'
    );
  }
  const message = `تحقق مسافر\nالاسم: ${name}\nالرقم: ${phone}\nالكود: ${code}`;
  return `https://wa.me/${BUSINESS_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

/**
 * Creates a new verification request and returns both the code (to show
 * the user in-app so they can double check what they're sending) and the
 * ready-to-open WhatsApp link.
 */
export async function createPhoneVerificationRequest(
  uid: string,
  name: string,
  phone: string
): Promise<{ code: string; whatsappUrl: string; requestId: string }> {
  const code = generateCode();
  const ref = doc(collection(db, 'phone_verifications'));
  const request: Omit<PhoneVerificationRequest, 'id'> = {
    uid,
    name,
    phone,
    code,
    status: 'pending_whatsapp',
    createdAt: Date.now(),
  };
  await setDoc(ref, request);
  return { code, whatsappUrl: buildWhatsAppVerifyLink(name, phone, code), requestId: ref.id };
}

/** Live status for the *latest* verification request belonging to this user. */
export function watchMyLatestVerification(
  uid: string,
  onChange: (request: PhoneVerificationRequest | null) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const q = query(
    collection(db, 'phone_verifications'),
    where('uid', '==', uid),
    orderBy('createdAt', 'desc')
  );
  return onSnapshot(
    q,
    (snap) => {
      const first = snap.docs[0];
      onChange(first ? ({ id: first.id, ...first.data() } as PhoneVerificationRequest) : null);
    },
    (err) => onError?.(err)
  );
}

/** Admin queue: all requests still waiting for a human to check WhatsApp. */
export function watchPendingVerifications(
  onChange: (requests: PhoneVerificationRequest[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const q = query(
    collection(db, 'phone_verifications'),
    where('status', '==', 'pending_whatsapp'),
    orderBy('createdAt', 'asc')
  );
  return onSnapshot(
    q,
    (snap) =>
      onChange(snap.docs.map((d) => ({ id: d.id, ...d.data() } as PhoneVerificationRequest))),
    (err) => onError?.(err)
  );
}

/**
 * Admin action after visually confirming the code arrived in the business
 * WhatsApp inbox and matches. Flips both the request and the account doc
 * so the rest of the app can gate on accounts/{uid}.phoneVerified.
 */
export async function reviewPhoneVerification(
  requestId: string,
  uid: string,
  decision: Exclude<PhoneVerificationStatus, 'pending_whatsapp'>,
  reviewedByUid: string
) {
  await updateDoc(doc(db, 'phone_verifications', requestId), {
    status: decision,
    reviewedAt: Date.now(),
    reviewedBy: reviewedByUid,
  });
  if (decision === 'verified') {
    await updateDoc(doc(db, 'accounts', uid), {
      phoneVerified: true,
      updatedAt: Date.now(),
    });
  }
}
