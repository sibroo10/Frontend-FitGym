import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getApiErrorMessage, getValidationErrors } from '../../api/client';
import Alert from '../../components/Alert';
import FormError from '../../components/FormError';
import ThemeToggle from '../../components/ThemeToggle';
import { useAuth } from '../../context/AuthContext';
import { useCosmicEffects } from '../../hooks/useCosmicEffects';
import { useTheme } from '../../hooks/useTheme';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();

  useCosmicEffects();

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    password_confirmation: '',
  });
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
      await register(form);
      navigate('/member/dashboard', { replace: true });
    } catch (error) {
      const fieldErrors = getValidationErrors(error);
      setErrors(fieldErrors);
      setErrorMessage(
        getApiErrorMessage(error, 'Registrasi gagal. Periksa kembali data yang Anda isi.')
      );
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
        <div className="cosmic-card p-4 p-md-5 w-100" style={{ maxWidth: 480 }}>
          <div className="text-center mb-4">
            <span className="badge badge-soft-info rounded-pill px-3 py-2 mb-3">
              Akun Member Baru
            </span>
            <h1 className="h3 fw-bold mb-1">Daftar FitGym</h1>
            <p className="text-cosmic-muted small mb-0">
              Registrasi otomatis membuat akun dengan peran Member.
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
              <label htmlFor="reg-name" className="form-label small fw-semibold">
                Nama Lengkap
              </label>
              <input
                id="reg-name"
                name="name"
                type="text"
                className={`form-control ${errors.name ? 'is-invalid' : ''}`}
                placeholder="Contoh: Andi Wijaya"
                value={form.name}
                onChange={handleChange}
                required
              />
              <FormError errors={errors} name="name" />
            </div>

            <div className="mb-3">
              <label htmlFor="reg-email" className="form-label small fw-semibold">
                Email
              </label>
              <input
                id="reg-email"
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

            <div className="mb-3">
              <label htmlFor="reg-phone" className="form-label small fw-semibold">
                Nomor Telepon <span className="text-cosmic-muted fw-normal">(opsional)</span>
              </label>
              <input
                id="reg-phone"
                name="phone"
                type="tel"
                className={`form-control ${errors.phone ? 'is-invalid' : ''}`}
                placeholder="081234567890"
                value={form.phone}
                onChange={handleChange}
              />
              <FormError errors={errors} name="phone" />
            </div>

            <div className="row g-3 mb-4">
              <div className="col-12 col-sm-6">
                <label htmlFor="reg-password" className="form-label small fw-semibold">
                  Password
                </label>
                <div className="input-group">
                  <input
                    id="reg-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    className={`form-control ${errors.password ? 'is-invalid' : ''}`}
                    placeholder="Minimal 8 karakter"
                    value={form.password}
                    onChange={handleChange}
                    required
                  />
                  <button
                    type="button"
                    className="btn btn-cosmic-ghost px-2"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                  >
                    <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`} />
                  </button>
                </div>
                <FormError errors={errors} name="password" />
              </div>

              <div className="col-12 col-sm-6">
                <label htmlFor="reg-password-confirm" className="form-label small fw-semibold">
                  Konfirmasi Password
                </label>
                <input
                  id="reg-password-confirm"
                  name="password_confirmation"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  className={`form-control ${errors.password_confirmation ? 'is-invalid' : ''}`}
                  placeholder="Ulangi password"
                  value={form.password_confirmation}
                  onChange={handleChange}
                  required
                />
                <FormError errors={errors} name="password_confirmation" />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-cosmic-gold w-100 py-2"
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <span
                    className="spinner-border spinner-border-sm me-2"
                    aria-hidden="true"
                  />
                  Mendaftarkan...
                </>
              ) : (
                <>
                  <i className="bi bi-person-plus-fill me-2" />
                  Buat Akun Member
                </>
              )}
            </button>
          </form>

          <p className="text-center small text-cosmic-muted mt-4 mb-0">
            Sudah punya akun?{' '}
            <Link to="/login" className="fw-semibold text-cosmic-pink text-decoration-none">
              Masuk di sini
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
