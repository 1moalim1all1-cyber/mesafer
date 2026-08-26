import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import {
  onAuthStateChanged,
  type User as FirebaseUser,
} from 'firebase/auth';
import { doc, onSnapshot } from 'firebase/firestore';
import { auth, db } from '../firebase'; // your existing firebase.ts init
import type { AnyProfile, UserRole } from '../types/roles';

interface AuthState {
  firebaseUser: FirebaseUser | null;
  profile: AnyProfile | null;
  role: UserRole | null;
  loading: boolean;
  /** true once we've confirmed there's no account doc yet (needs onboarding) */
  needsOnboarding: boolean;
}

const AuthContext = createContext<AuthState>({
  firebaseUser: null,
  profile: null,
  role: null,
  loading: true,
  needsOnboarding: false,
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<AnyProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [needsOnboarding, setNeedsOnboarding] = useState(false);

  // Step 1: track Firebase Auth session
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setFirebaseUser(u);
      if (!u) {
        setProfile(null);
        setLoading(false);
      }
    });
    return unsub;
  }, []);

  // Step 2: once we have a Firebase user, subscribe to their account doc
  // (live — so a role change or admin suspension reflects immediately).
  useEffect(() => {
    if (!firebaseUser) return;

    setLoading(true);
    const ref = doc(db, 'accounts', firebaseUser.uid);
    const unsub = onSnapshot(
      ref,
      (snap) => {
        if (snap.exists()) {
          setProfile(snap.data() as AnyProfile);
          setNeedsOnboarding(false);
        } else {
          setProfile(null);
          setNeedsOnboarding(true); // signed in, no account doc -> send to registration
        }
        setLoading(false);
      },
      (err) => {
        console.error('Failed to load account profile:', err);
        setLoading(false);
      }
    );
    return unsub;
  }, [firebaseUser]);

  const value: AuthState = {
    firebaseUser,
    profile,
    role: profile?.role ?? null,
    loading,
    needsOnboarding,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
