import {
  collection,
  query,
  where,
  orderBy,
  onSnapshot,
  doc,
  runTransaction,
  serverTimestamp,
  type Unsubscribe,
} from 'firebase/firestore';
import { db } from '../firebase';
import type { DriverProfile, DriverStatus } from '../types/roles';

/**
 * Live-subscribes to drivers in a given status (defaults to the review queue).
 * Returns an unsubscribe function — call it in your component's cleanup.
 */
export function watchDriversByStatus(
  status: DriverStatus | DriverStatus[],
  onChange: (drivers: DriverProfile[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const statuses = Array.isArray(status) ? status : [status];
  const q = query(
    collection(db, 'accounts'),
    where('role', '==', 'driver'),
    where('status', 'in', statuses),
    orderBy('createdAt', 'asc')
  );

  return onSnapshot(
    q,
    (snap) => onChange(snap.docs.map((d) => d.data() as DriverProfile)),
    (err) => onError?.(err)
  );
}

interface ReviewDecisionInput {
  driverUid: string;
  decision: 'approved' | 'rejected' | 'suspended';
  reviewedByUid: string;
  reason?: string; // required for rejected/suspended, shown to the driver
}

/**
 * Approves/rejects/suspends a driver and writes an audit log entry in the
 * same transaction, so the two can never drift apart (e.g. status changes
 * without a trace of who did it).
 */
export async function reviewDriver({
  driverUid,
  decision,
  reviewedByUid,
  reason,
}: ReviewDecisionInput) {
  if (decision !== 'approved' && !reason) {
    throw new Error('A reason is required when rejecting or suspending a driver');
  }

  const accountRef = doc(db, 'accounts', driverUid);
  const logRef = doc(collection(db, 'audit_logs'));

  await runTransaction(db, async (tx) => {
    const snap = await tx.get(accountRef);
    if (!snap.exists()) throw new Error('Driver account not found');
    const data = snap.data() as DriverProfile;
    if (data.role !== 'driver') throw new Error('Account is not a driver');

    tx.update(accountRef, {
      status: decision,
      updatedAt: Date.now(),
    });

    tx.set(logRef, {
      action: 'driver_review',
      targetUid: driverUid,
      performedBy: reviewedByUid,
      decision,
      reason: reason ?? null,
      timestamp: serverTimestamp(),
    });
  });
}
