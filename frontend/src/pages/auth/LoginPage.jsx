import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { getApiErrorMessage, getValidationErrors } from '../../api/client';
import Alert from '../../components/Alert';
import FormError from '../../components/FormError';
import ThemeToggle from '../../components/ThemeToggle';
import { getHomePathByRole, useAuth } from '../../context/AuthContext';
import { useCosmicEffects } from '../../hooks/useCosmicEffects';
import { useTheme } from '../../hooks/useTheme';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();

  useCosmicEffects();

  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setErrors({});
    setSubmitting(true);

    try {
      const res = await login(form);
      const userRole = res.data?.user?.role;
      const fromPath = location.state?.from?.pathname;
      const target =
        fromPath &&
        ((userRole === 'admin' && fromPath.startsWith('/admin')) ||
          (userRole === 'member' && fromPath.startsWith('/member')))
          ? fromPath
          : getHomePathByRole(userRole);

      navigate(target, { replace: true });
    } catch (error) {
      const fieldErrors = getValidationErrors(error);
      setErrors(fieldErrors);
      setErrorMessage(getApiErrorMessage(error, 'Email atau password tidak valid.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="cosmic-canvas min-vh-100 d-flex flex-column">
      <div className="container py-3 d-flex justify-content-between align-items-center">
        <Link to="/login" className="d-flex align-items-center gap-2 text-decoration-none">
          <span className="brand-mark">
            <i className="bi bi-lightning-charge-fill" />
          </span>
          <span className="font-display fw-bold fs-5" style={{ color: 'var(--fg-text)' }}>
            FitGym
          </span>
        </Link>
        <ThemeToggle theme={theme} onToggle={toggleTheme} />
      </div>

      <main className="flex-grow-1 d-flex align-items-center justify-content-center px-3 py-4">
        <div className="cosmic-card p-4 p-md-5 w-100" style={{ maxWidth: 440 }}>
          <div className="text-center mb-4">
            <span className="badge badge-soft-warning rounded-pill px-3 py-2 mb-3">
              Selamat Datang Kembali
            </span>
            <h1 className="h3 fw-bold mb-1">Masuk ke FitGym</h1>
            <p className="text-cosmic-muted small mb-0">
              Kelola membership, presensi, dan jadwal kelas Anda.
            </p>
          </div>

          <Alert
            type="danger"
            message={errorMessage}
            onClose={() => setErrorMessage('')}
            className="mb-3"
          />

          <form onSubmit={handleSubmit} noValidate>
            <div className="mb-3">
              <label htmlFor="login-email" className="form-label small fw-semibold">
                Email
              </label>
              <input
                id="login-email"
                name="email"
                type="email"
                autoComplete="email"
                className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                placeholder="nama@email.com"
                value={form.email}
                onChange={handleChange}
                required
              />
              <FormError errors={errors} name="email" />
            </div>

            <div className="mb-4">
              <label htmlFor="login-password" className="form-label small fw-semibold">
                Password
              </label>
              <div className="input-group">
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  className={`form-control ${errors.password ? 'is-invalid' : ''}`}
                  placeholder="Masukkan password"
                  value={form.password}
                  onChange={handleChange}
                  required
                />
                <button
                  type="button"
                  className="btn btn-cosmic-ghost"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                >
                  <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`} />
                </button>
              </div>
              <FormError errors={errors} name="password" />
            </div>

            <button
              type="submit"
              className="btn btn-cosmic-primary w-100 py-2"
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <span
                    className="spinner-border spinner-border-sm me-2"
                    aria-hidden="true"
                  />
                  Memproses...
                </>
              ) : (
                <>
                  <i className="bi bi-box-arrow-in-right me-2" />
                  Masuk
                </>
              )}
            </button>
          </form>

          <p className="text-center small text-cosmic-muted mt-4 mb-0">
            Belum punya akun?{' '}
            <Link to="/register" className="fw-semibold text-cosmic-gold text-decoration-none">
              Daftar sebagai Member
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
