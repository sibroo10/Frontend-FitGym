import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import ThemeToggle from '../components/ThemeToggle';
import { useAuth } from '../context/AuthContext';
import { useCosmicEffects } from '../hooks/useCosmicEffects';
import { useTheme } from '../hooks/useTheme';

const ADMIN_MENU = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: 'bi-speedometer2' },
  { to: '/admin/plans', label: 'Paket Membership', icon: 'bi-box-seam' },
  { to: '/admin/vouchers', label: 'Voucher', icon: 'bi-ticket-perforated' },
  { to: '/admin/users', label: 'Pengguna', icon: 'bi-people' },
  { to: '/admin/classes', label: 'Kelas Gym', icon: 'bi-calendar2-week' },
  { to: '/admin/payments', label: 'Validasi Bayar', icon: 'bi-credit-card-2-front' },
  { to: '/admin/attendances', label: 'Presensi', icon: 'bi-person-check' },
  { to: '/admin/reports', label: 'Laporan', icon: 'bi-bar-chart-line' },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useCosmicEffects();

  const onLogout = logout;

  const closeSidebar = () => setSidebarOpen(false);

  const renderBrand = () => (
    <Link
      to="/admin/dashboard"
      onClick={closeSidebar}
      className="d-flex align-items-center gap-2 text-decoration-none text-white"
    >
      <span className="brand-mark">
        <i className="bi bi-lightning-charge-fill" />
      </span>
      <div className="lh-sm">
        <div className="font-display fw-bold fs-5">FitGym</div>
        <div className="small text-white-50" style={{ fontSize: '0.72rem' }}>
          Panel Admin
        </div>
      </div>
    </Link>
  );

  const renderNavLinks = () => (
    <nav className="nav flex-column gap-1 mt-4" aria-label="Menu admin">
      {ADMIN_MENU.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          onClick={closeSidebar}
          className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
        >
          <i className={`bi ${item.icon}`} />
          <span>{item.label}</span>
        </NavLink>
      ))}
    </nav>
  );

  const renderSidebarFooter = () => (
    <div className="mt-auto pt-4 border-top border-light border-opacity-10">
      <div className="d-flex align-items-center gap-2 mb-3 px-2">
        <div
          className="rounded-circle d-inline-flex align-items-center justify-content-center fw-bold flex-shrink-0"
          style={{
            width: '2.2rem',
            height: '2.2rem',
            background: 'rgba(255, 209, 102, 0.2)',
            color: '#ffd166',
          }}
        >
          {(user?.name || 'A').charAt(0).toUpperCase()}
        </div>
        <div className="overflow-hidden lh-sm">
          <div className="small fw-semibold text-white text-truncate">
            {user?.name || 'Admin FitGym'}
          </div>
          <div className="text-white-50 text-truncate" style={{ fontSize: '0.72rem' }}>
            {user?.email || 'admin@gym.com'}
          </div>
        </div>
      </div>
      {onLogout && (
        <button
          type="button"
          onClick={onLogout}
          className="btn btn-sm btn-outline-light w-100 rounded-3 d-flex align-items-center justify-content-center gap-2"
        >
          <i className="bi bi-box-arrow-right" />
          <span>Keluar</span>
        </button>
      )}
    </div>
  );

  return (
    <div className="cosmic-canvas admin-shell">
      {/* Sidebar Desktop */}
      <aside className="admin-sidebar d-none d-lg-flex p-3">
        {renderBrand()}
        {renderNavLinks()}
        {renderSidebarFooter()}
      </aside>

      {/* Sidebar Offcanvas Mobile */}
      {sidebarOpen && (
        <>
          <div
            className="offcanvas-backdrop fade show d-lg-none"
            onClick={closeSidebar}
          />
          <aside
            className="offcanvas offcanvas-start show admin-offcanvas d-lg-none p-3 d-flex flex-column"
            tabIndex="-1"
            role="dialog"
            aria-modal="true"
            aria-label="Menu navigasi admin"
          >
            <div className="d-flex align-items-center justify-content-between">
              {renderBrand()}
              <button
                type="button"
                className="btn-close btn-close-white"
                aria-label="Tutup menu"
                onClick={closeSidebar}
              />
            </div>
            {renderNavLinks()}
            {renderSidebarFooter()}
          </aside>
        </>
      )}

      {/* Area Konten Utama */}
      <div className="admin-main">
        <header className="admin-topbar px-3 px-md-4 py-2 d-flex align-items-center justify-content-between gap-2">
          <div className="d-flex align-items-center gap-2">
            <button
              type="button"
              className="btn btn-sm btn-cosmic-ghost d-lg-none"
              aria-label="Buka menu navigasi"
              onClick={() => setSidebarOpen(true)}
            >
              <i className="bi bi-list fs-5" />
            </button>
            <span className="small text-cosmic-muted d-none d-sm-inline">
              FitGym Management Console
            </span>
          </div>

          <div className="d-flex align-items-center gap-2">
            <ThemeToggle theme={theme} onToggle={toggleTheme} />
          </div>
        </header>

        <main className="flex-grow-1 p-3 p-md-4">
          <div className="container-fluid px-0">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
