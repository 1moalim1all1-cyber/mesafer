import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import PhoneVerification from './PhoneVerification';

export default function VerifyPhone() {
  const navigate = useNavigate();
  const { role } = useAuth();

  function handleVerified() {
    if (role === 'driver') navigate('/driver/documents');
    else navigate('/');
  }

  return <PhoneVerification onVerified={handleVerified} />;
}
