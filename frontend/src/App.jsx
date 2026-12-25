import { Navigate, Route, Routes } from 'react-router-dom';
import { getHomePathByRole, useAuth } from './context/AuthContext';
import AdminLayout from './layouts/AdminLayout';
import MemberLayout from './layouts/MemberLayout';
import AdminAttendancesPage from './pages/admin/AdminAttendancesPage';
import AdminClassesPage from './pages/admin/AdminClassesPage';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminPaymentDetailPage from './pages/admin/AdminPaymentDetailPage';
import AdminPaymentsPage from './pages/admin/AdminPaymentsPage';
import AdminPlansPage from './pages/admin/AdminPlansPage';
import AdminReportsPage from './pages/admin/AdminReportsPage';
import AdminUsersPage from './pages/admin/AdminUsersPage';
import AdminVouchersPage from './pages/admin/AdminVouchersPage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import MemberAttendancesPage from './pages/member/MemberAttendancesPage';
import MemberBookingsPage from './pages/member/MemberBookingsPage';
import MemberCheckoutPage from './pages/member/MemberCheckoutPage';
import MemberClassesPage from './pages/member/MemberClassesPage';
import MemberDashboardPage from './pages/member/MemberDashboardPage';
import MemberPaymentDetailPage from './pages/member/MemberPaymentDetailPage';
import MemberPaymentsPage from './pages/member/MemberPaymentsPage';
import MemberPlansPage from './pages/member/MemberPlansPage';
import ForbiddenPage from './pages/ForbiddenPage';
import NotFoundPage from './pages/NotFoundPage';
import GuestRoute from './routes/GuestRoute';
import ProtectedRoute from './routes/ProtectedRoute';
import RoleRoute from './routes/RoleRoute';

function RootRedirect() {
  const { isAuthenticated, user, loading } = useAuth();
  if (loading) return null;
  if (isAuthenticated && user) {
    return <Navigate to={getHomePathByRole(user.role)} replace />;
  }
  return <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<RootRedirect />} />

      {/* Route Tamu (Publik) */}
      <Route element={<GuestRoute />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>

      {/* Route Terproteksi */}
      <Route element={<ProtectedRoute />}>
        {/* Area Admin */}
        <Route element={<RoleRoute allowedRoles={['admin']} />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboardPage />} />
            <Route path="plans" element={<AdminPlansPage />} />
            <Route path="vouchers" element={<AdminVouchersPage />} />
            <Route path="users" element={<AdminUsersPage />} />
            <Route path="classes" element={<AdminClassesPage />} />
            <Route path="payments" element={<AdminPaymentsPage />} />
            <Route path="payments/:id" element={<AdminPaymentDetailPage />} />
            <Route path="attendances" element={<AdminAttendancesPage />} />
            <Route path="reports" element={<AdminReportsPage />} />
          </Route>
        </Route>

        {/* Area Member */}
        <Route element={<RoleRoute allowedRoles={['member']} />}>
          <Route path="/member" element={<MemberLayout />}>
            <Route index element={<Navigate to="/member/dashboard" replace />} />
            <Route path="dashboard" element={<MemberDashboardPage />} />
            <Route path="plans" element={<MemberPlansPage />} />
            <Route path="checkout/:id" element={<MemberCheckoutPage />} />
            <Route path="payments" element={<MemberPaymentsPage />} />
            <Route path="payments/:id" element={<MemberPaymentDetailPage />} />
            <Route path="attendances" element={<MemberAttendancesPage />} />
            <Route path="classes" element={<MemberClassesPage />} />
            <Route path="bookings" element={<MemberBookingsPage />} />
          </Route>
        </Route>
      </Route>

      {/* Halaman Error */}
      <Route path="/403" element={<ForbiddenPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
