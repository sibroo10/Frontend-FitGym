import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import ThemeToggle from '../components/ThemeToggle';
import { useAuth } from '../context/AuthContext';
import { useCosmicEffects } from '../hooks/useCosmicEffects';
import { useTheme } from '../hooks/useTheme';

const MEMBER_MENU = [
  { to: '/member/dashboard', label: 'Dashboard', icon: 'bi-house-door' },
  { to: '/member/plans', label: 'Paket', icon: 'bi-box-seam' },
  { to: '/member/classes', label: 'Kelas', icon: 'bi-calendar2-week' },
  { to: '/member/bookings', label: 'Booking', icon: 'bi-bookmark-check' },
  { to: '/member/payments', label: 'Pembayaran', icon: 'bi-receipt' },
  { to: '/member/attendances', label: 'Presensi', icon: 'bi-clock-history' },
];

export default function MemberLayout() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [navOpen, setNavOpen] = useState(false);

  useCosmicEffects();

  const onLogout = logout;

  return (
    <div className="cosmic-canvas d-flex flex-column min-vh-100">
      <nav className="navbar navbar-expand-lg member-navbar py-2">
        <div className="container">
          <Link
            to="/member/dashboard"
            className="navbar-brand d-flex align-items-center gap-2 text-decoration-none"
            onClick={() => setNavOpen(false)}
          >
            <span className="brand-mark">
              <i className="bi bi-lightning-charge-fill" />
            </span>
            <span className="font-display fw-bold fs-5" style={{ color: 'var(--fg-text)' }}>
              FitGym
            </span>
          </Link>

          <div className="d-flex align-items-center gap-2 order-lg-3">
            <ThemeToggle theme={theme} onToggle={toggleTheme} />
            {onLogout && (
              <button
                type="button"
                onClick={onLogout}
                className="btn btn-sm btn-cosmic-ghost d-none d-lg-inline-flex align-items-center gap-1"
              >
                <i className="bi bi-box-arrow-right" />
                <span>Keluar</span>
              </button>
            )}
            <button
              type="button"
              className="btn btn-sm btn-cosmic-ghost d-lg-none"
              aria-label="Toggle navigasi"
              aria-expanded={navOpen}
              onClick={() => setNavOpen((prev) => !prev)}
            >
              <i className={`bi ${navOpen ? 'bi-x-lg' : 'bi-list'} fs-5`} />
            </button>
          </div>

          <div className={`collapse navbar-collapse order-lg-2 ${navOpen ? 'show' : ''}`}>
            <ul className="navbar-nav mx-lg-auto my-2 my-lg-0 gap-1">
              {MEMBER_MENU.map((item) => (
                <li className="nav-item" key={item.to}>
                  <NavLink
                    to={item.to}
                    onClick={() => setNavOpen(false)}
                    className={({ isActive }) =>
                      `nav-link d-flex align-items-center gap-2 ${isActive ? 'active' : ''}`
                    }
                  >
                    <i className={`bi ${item.icon}`} />
                    <span>{item.label}</span>
                  </NavLink>
                </li>
              ))}
            </ul>

            <div className="d-lg-none pt-2 mt-2 border-top border-secondary-subtle d-flex align-items-center justify-content-between">
              <div className="small text-cosmic-muted text-truncate pe-2">
                {user?.name || 'Member FitGym'}
              </div>
              {onLogout && (
                <button
                  type="button"
                  onClick={onLogout}
                  className="btn btn-sm btn-outline-danger rounded-3"
                >
                  <i className="bi bi-box-arrow-right me-1" />
                  Keluar
                </button>
              )}
            </div>
          </div>
        </div>
      </nav>

      <main className="flex-grow-1 py-4">
        <div className="container">
          <Outlet />
        </div>
      </main>

      <footer className="py-3 border-top border-secondary-subtle">
        <div className="container d-flex flex-column flex-sm-row align-items-center justify-content-between gap-2 small text-cosmic-muted">
          <span>FitGym UAS &copy; {new Date().getFullYear()}</span>
          <span>Tema Kosmik · Navy #14113a · Emas #ffd166 · Pink #ff5c8a</span>
        </div>
      </footer>
    </div>
  );
}
