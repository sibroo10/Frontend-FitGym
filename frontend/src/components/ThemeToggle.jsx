export default function ThemeToggle({ theme, onToggle, className = '' }) {
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={onToggle}
      className={`btn btn-sm btn-cosmic-ghost d-inline-flex align-items-center gap-2 ${className}`}
      aria-label={isDark ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
      title={isDark ? 'Ganti ke mode terang' : 'Ganti ke mode gelap'}
    >
      <i className={`bi ${isDark ? 'bi-sun-fill text-cosmic-gold' : 'bi-moon-stars-fill text-cosmic-pink'}`} />
      <span className="d-none d-sm-inline">{isDark ? 'Terang' : 'Gelap'}</span>
    </button>
  );
}
