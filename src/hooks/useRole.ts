import { useAuth } from '../contexts/AuthContext';
import type { UserRole } from '../types/roles';

export function useRole() {
  const { role, profile } = useAuth();

  return {
    role,
    profile,
    isUser: role === 'user',
    isDriver: role === 'driver',
    isMerchant: role === 'merchant',
    isAdmin: role === 'admin',
    isSupport: role === 'support' || role === 'admin',
    has: (allowed: UserRole[]) => role !== null && allowed.includes(role),
  };
}
