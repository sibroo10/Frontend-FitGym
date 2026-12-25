export default function Loading({ text = 'Memuat data...', fullPage = false }) {
  return (
    <div
      className={`d-flex flex-column align-items-center justify-content-center text-center ${
        fullPage ? 'min-vh-100' : 'py-5'
      }`}
      role="status"
      aria-live="polite"
    >
      <div
        className="spinner-border text-warning mb-3"
        style={{ width: '2.4rem', height: '2.4rem' }}
        aria-hidden="true"
      />
      <p className="mb-0 text-cosmic-muted small">{text}</p>
    </div>
  );
}
