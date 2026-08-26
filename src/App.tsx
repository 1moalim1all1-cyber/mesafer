import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import { RoleGuard } from './components/RoleGuard';

import Login from './pages/Login';
import Onboarding from './pages/Onboarding';
import RiderRegistration from './pages/RiderRegistration';
import DriverRegistration from './pages/DriverRegistration';
import DriverDocumentUpload from './pages/DriverDocumentUpload';
import DriverPendingApproval from './pages/DriverPendingApproval';
import VerifyPhone from './pages/VerifyPhone';

import AdminDashboard from './pages/admin/AdminDashboard';
import DriverApprovals from './pages/admin/DriverApprovals';
import DriverDetail from './pages/admin/DriverDetail';
import PricingSettings from './pages/admin/PricingSettings';
import PhoneVerifications from './pages/admin/PhoneVerifications';

/** Placeholder rider home — replace with the real ride-booking screen later. */
function RiderHome() {
  const { profile } = useAuth();
  return (
    <div className="min-h-screen flex items-center justify-center p-6" dir="rtl">
      <div className="text-center">
        <h1 className="text-xl font-bold text-slate-900 mb-2">
          أهلاً {profile?.name || ''} 👋
        </h1>
        <p className="text-sm text-slate-500">
          شاشة حجز المشاوير لسه هتتبني — إنت دلوقتي مسجّل بنجاح كراكب.
        </p>
      </div>
    </div>
  );
}

/** Placeholder driver home for approved drivers. */
function DriverHome() {
  return (
    <div className="min-h-screen flex items-center justify-center p-6" dir="rtl">
      <div className="text-center">
        <h1 className="text-xl font-bold text-slate-900 mb-2">أهلاً كابتن 🚗</h1>
        <p className="text-sm text-slate-500">
          تطبيق الكابتن الفعلي (استقبال الطلبات، الأونلاين/أوفلاين) لسه هيتبني.
        </p>
      </div>
    </div>
  );
}

function RootRedirect() {
  const { firebaseUser, profile, role, loading, needsOnboarding } = useAuth();
  if (loading) return null;
  if (!firebaseUser) return <Navigate to="/login" replace />;
  if (needsOnboarding) return <Navigate to="/onboarding" replace />;
  if (role === 'admin' || role === 'support') return <Navigate to="/admin" replace />;
  if (profile && !profile.phoneVerified) return <Navigate to="/verify-phone" replace />;
  if (role === 'driver') return <Navigate to="/driver/pending-approval" replace />;
  return <RiderHome />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<RootRedirect />} />
      <Route path="/login" element={<Login />} />
      <Route path="/onboarding" element={<Onboarding />} />
      <Route
        path="/verify-phone"
        element={
          <RoleGuard allow={['user', 'driver', 'merchant']}>
            <VerifyPhone />
          </RoleGuard>
        }
      />

      {/* ---- Rider onboarding ---- */}
      <Route path="/rider/register" element={<RiderRegistration />} />

      {/* ---- Driver onboarding ---- */}
      <Route path="/driver/register" element={<DriverRegistration />} />
      <Route
        path="/driver/documents"
        element={
          <RoleGuard allow={['driver']}>
            <DriverDocumentUpload />
          </RoleGuard>
        }
      />
      <Route
        path="/driver/pending-approval"
        element={
          <RoleGuard allow={['driver']}>
            <DriverPendingApproval />
          </RoleGuard>
        }
      />
      <Route
        path="/driver/home"
        element={
          <RoleGuard allow={['driver']}>
            <DriverHome />
          </RoleGuard>
        }
      />

      {/* ---- Admin ---- */}
      <Route
        path="/admin"
        element={
          <RoleGuard allow={['admin']}>
            <AdminDashboard />
          </RoleGuard>
        }
      />
      <Route
        path="/admin/drivers"
        element={
          <RoleGuard allow={['admin', 'support']}>
            <DriverApprovals />
          </RoleGuard>
        }
      />
      <Route
        path="/admin/drivers/:uid"
        element={
          <RoleGuard allow={['admin', 'support']}>
            <DriverDetail />
          </RoleGuard>
        }
      />
      <Route
        path="/admin/pricing"
        element={
          <RoleGuard allow={['admin']}>
            <PricingSettings />
          </RoleGuard>
        }
      />
      <Route
        path="/admin/phone-verifications"
        element={
          <RoleGuard allow={['admin', 'support']}>
            <PhoneVerifications />
          </RoleGuard>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
