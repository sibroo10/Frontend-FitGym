import { Navigate, Outlet } from 'react-router-dom';
import Loading from '../components/Loading';
import { getHomePathByRole, useAuth } from '../context/AuthContext';

export default function GuestRoute() {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return <Loading fullPage text="Memuat aplikasi..." />;
  }

  if (isAuthenticated && user) {
    return <Navigate to={getHomePathByRole(user.role)} replace />;
  }

  return <Outlet />;
}
