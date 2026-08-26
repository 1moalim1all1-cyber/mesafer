import { doc, setDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';
import type { DriverDocKind } from './cloudinary';

/**
 * Merges one uploaded document URL into driver_documents/{uid}.
 * Uses setDoc(..., { merge: true }) so uploading docs one-by-one never
 * wipes out previously uploaded ones.
 */
export async function saveDriverDocumentUrl(
  driverUid: string,
  kind: DriverDocKind,
  url: string
) {
  const ref = doc(db, 'driver_documents', driverUid);
  await setDoc(
    ref,
    { [kind]: url, updatedAt: serverTimestamp() },
    { merge: true }
  );
}

/**
 * Once all four required documents are uploaded, flips the driver from
 * 'pending' to 'under_review' so they show up in the admin queue with a
 * distinct label (vs. someone who registered but never finished uploading).
 */
export async function markDriverUnderReview(driverUid: string) {
  const ref = doc(db, 'accounts', driverUid);
  await updateDoc(ref, { status: 'under_review', updatedAt: Date.now() });
}
