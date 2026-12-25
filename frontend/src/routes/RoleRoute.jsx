import { Navigate, Outlet } from 'react-router-dom';
import Loading from '../components/Loading';
import { useAuth } from '../context/AuthContext';

export default function RoleRoute({ allowedRoles = [] }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <Loading fullPage text="Memeriksa hak akses..." />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return <Navigate to="/403" replace />;
  }

  return <Outlet />;
}
