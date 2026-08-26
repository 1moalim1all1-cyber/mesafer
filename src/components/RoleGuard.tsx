import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import type { UserRole } from '../types/roles';

interface RoleGuardProps {
  allow: UserRole[];
  children: ReactNode;
  /** where to send someone who's signed in but has the wrong role */
  redirectTo?: string;
}

/**
 * Client-side gate. This is a UX convenience only — the real enforcement
 * lives in firestore.rules, since a client check can always be bypassed
 * by someone editing the bundle. Never trust this alone for anything
 * that touches money, driver approval, or admin data.
 */
export function RoleGuard({ allow, children, redirectTo = '/' }: RoleGuardProps) {
  const { firebaseUser, role, loading, needsOnboarding } = useAuth();

  if (loading) return null; // or a skeleton, per your loading-state pattern

  if (!firebaseUser) return <Navigate to="/login" replace />;
  if (needsOnboarding) return <Navigate to="/onboarding" replace />;
  if (!role || !allow.includes(role)) return <Navigate to={redirectTo} replace />;

  return <>{children}</>;
}

/** Convenience wrapper: driver must also be status === 'approved' to see the driver app. */
export function ApprovedDriverGuard({ children }: { children: ReactNode }) {
  const { profile, loading } = useAuth();

  if (loading) return null;
  if (!profile || profile.role !== 'driver') return <Navigate to="/login" replace />;
  if (profile.status !== 'approved') return <Navigate to="/driver/pending-approval" replace />;

  return <>{children}</>;
}
