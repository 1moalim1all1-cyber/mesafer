/**
 * MOSAFER — Role & Permission model
 * Kept intentionally small and flat so it works on Firebase Spark
 * (no Cloud Functions needed to enforce this — Firestore Security Rules do it).
 */

export type UserRole = 'user' | 'driver' | 'merchant' | 'admin' | 'support';

export type DriverStatus =
  | 'pending'        // just registered, docs not reviewed
  | 'under_review'   // admin is reviewing documents
  | 'approved'       // can go online and accept trips
  | 'rejected'
  | 'suspended';

export interface BaseAccount {
  uid: string;                // Firebase Auth UID (source of truth)
  role: UserRole;
  phone: string;               // E.164, e.g. +201234567890
  email?: string;
  name: string;
  photoUrl?: string;
  country: 'EG' | 'SA';
  city: string;
  language: 'ar' | 'en';
  createdAt: number;           // epoch ms
  updatedAt: number;
  isActive: boolean;           // admin can deactivate any account
}

export interface RiderProfile extends BaseAccount {
  role: 'user';
  savedLocations?: { label: string; lat: number; lng: number }[];
  walletBalance: number;       // EGP/SAR minor units (avoid float drift)
  referralCode: string;
  referredBy?: string;
}

export interface DriverProfile extends BaseAccount {
  role: 'driver';
  status: DriverStatus;
  nationalId: string;
  licenseNumber: string;
  vehicleId?: string;          // -> vehicles/{id}
  isOnline: boolean;
  rating: number;               // running average, updated via transaction
  ratingCount: number;
  walletBalance: number;
  commissionPct: number;        // resolved from country/city/service settings
}

export interface MerchantProfile extends BaseAccount {
  role: 'merchant';
  storeId?: string;             // -> stores/{id}
}

export interface AdminProfile extends BaseAccount {
  role: 'admin' | 'support';
  // Admin permissions are intentionally coarse for v1 — a single 'admin'
  // role with full access, plus 'support' with read + limited write.
  // Split into granular permissions later only if a second admin is hired;
  // premature fine-graining just adds rules to maintain solo.
}

export type AnyProfile =
  | RiderProfile
  | DriverProfile
  | MerchantProfile
  | AdminProfile;
