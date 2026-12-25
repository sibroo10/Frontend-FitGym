export default function EmptyState({
  icon = 'bi-inbox',
  title = 'Belum ada data',
  description = 'Data yang Anda cari belum tersedia saat ini.',
  action = null,
}) {
  return (
    <div className="text-center py-5 px-3">
      <div
        className="mx-auto mb-3 d-inline-flex align-items-center justify-content-center rounded-circle"
        style={{
          width: '3.5rem',
          height: '3.5rem',
          background: 'rgba(255, 209, 102, 0.14)',
          color: 'var(--fg-gold)',
          fontSize: '1.5rem',
        }}
      >
        <i className={`bi ${icon}`} />
      </div>
      <h6 className="fw-bold mb-1">{title}</h6>
      <p className="text-cosmic-muted small mb-3 mx-auto" style={{ maxWidth: 420 }}>
        {description}
      </p>
      {action}
    </div>
  );
}
