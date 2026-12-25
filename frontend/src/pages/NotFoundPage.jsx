import { Link } from 'react-router-dom';
import { getHomePathByRole, useAuth } from '../context/AuthContext';
import { useCosmicEffects } from '../hooks/useCosmicEffects';

export default function NotFoundPage() {
  const { user, isAuthenticated } = useAuth();
  useCosmicEffects();

  const homePath = isAuthenticated ? getHomePathByRole(user?.role) : '/login';

  return (
    <div className="cosmic-canvas min-vh-100 d-flex align-items-center justify-content-center px-3">
      <div className="cosmic-card p-4 p-md-5 text-center" style={{ maxWidth: 480 }}>
        <div
          className="mx-auto mb-3 d-inline-flex align-items-center justify-content-center rounded-circle"
          style={{
            width: '4.5rem',
            height: '4.5rem',
            background: 'rgba(255, 209, 102, 0.16)',
            color: 'var(--fg-gold)',
            fontSize: '2rem',
          }}
        >
          <i className="bi bi-compass-fill" />
        </div>
        <div className="display-4 fw-bold text-cosmic-gold mb-1">404</div>
        <h1 className="h4 fw-bold mb-2">Halaman Tidak Ditemukan</h1>
        <p className="text-cosmic-muted mb-4">
          Halaman yang Anda cari tidak tersedia atau telah dipindahkan.
        </p>
        <Link to={homePath} className="btn btn-cosmic-gold px-4 py-2">
          <i className="bi bi-house-door me-2" />
          {isAuthenticated ? 'Kembali ke Dashboard' : 'Ke Halaman Login'}
        </Link>
      </div>
    </div>
  );
}
