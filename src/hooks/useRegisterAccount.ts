import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../contexts/AuthContext';
import type { RiderProfile, DriverProfile, MerchantProfile } from '../types/roles';

type RegisterInput =
  | (Omit<RiderProfile, 'uid' | 'createdAt' | 'updatedAt' | 'isActive' | 'walletBalance' | 'referralCode' | 'phoneVerified'>)
  | (Omit<DriverProfile, 'uid' | 'createdAt' | 'updatedAt' | 'isActive' | 'status' | 'rating' | 'ratingCount' | 'walletBalance' | 'phoneVerified'>)
  | (Omit<MerchantProfile, 'uid' | 'createdAt' | 'updatedAt' | 'isActive' | 'phoneVerified'>);

/**
 * Creates the accounts/{uid} doc right after Firebase Auth sign-up.
 * This is the ONLY place a new account is created client-side — the
 * security rules reject any 'role' other than user/driver/merchant here,
 * so admin/support accounts must be created manually by an existing admin.
 */
export function useRegisterAccount() {
  const { firebaseUser } = useAuth();

  async function register(input: RegisterInput) {
    if (!firebaseUser) throw new Error('Must be signed in before registering an account');

    const base = {
      ...input,
      uid: firebaseUser.uid,
      isActive: true,
      phoneVerified: false, // flipped only by admin, via reviewPhoneVerification
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    const payload =
      input.role === 'driver'
        ? { ...base, status: 'pending' as const, rating: 0, ratingCount: 0, walletBalance: 0 }
        : input.role === 'user'
        ? { ...base, walletBalance: 0, referralCode: firebaseUser.uid.slice(0, 8).toUpperCase() }
        : base;

    await setDoc(doc(db, 'accounts', firebaseUser.uid), payload);
  }

  return { register };
}
