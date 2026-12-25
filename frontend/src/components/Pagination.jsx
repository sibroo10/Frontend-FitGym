export default function Pagination({ meta, onPageChange }) {
  if (!meta || !meta.last_page || meta.last_page <= 1) {
    return null;
  }

  const current = Number(meta.current_page || 1);
  const last = Number(meta.last_page || 1);
  const pages = [];

  for (let i = Math.max(1, current - 2); i <= Math.min(last, current + 2); i += 1) {
    pages.push(i);
  }

  return (
    <div className="d-flex flex-column flex-sm-row align-items-center justify-content-between gap-2 pt-3">
      <div className="small text-cosmic-muted">
        Menampilkan <strong>{meta.from || 0}</strong>–<strong>{meta.to || 0}</strong> dari{' '}
        <strong>{meta.total || 0}</strong> data
      </div>
      <nav aria-label="Navigasi halaman">
        <ul className="pagination pagination-sm mb-0 gap-1">
          <li className={`page-item ${current <= 1 ? 'disabled' : ''}`}>
            <button
              type="button"
              className="page-link rounded-2"
              disabled={current <= 1}
              onClick={() => onPageChange(current - 1)}
              aria-label="Halaman sebelumnya"
            >
              <i className="bi bi-chevron-left" />
            </button>
          </li>

          {pages.map((page) => (
            <li key={page} className={`page-item ${page === current ? 'active' : ''}`}>
              <button
                type="button"
                className="page-link rounded-2"
                onClick={() => onPageChange(page)}
              >
                {page}
              </button>
            </li>
          ))}

          <li className={`page-item ${current >= last ? 'disabled' : ''}`}>
            <button
              type="button"
              className="page-link rounded-2"
              disabled={current >= last}
              onClick={() => onPageChange(current + 1)}
              aria-label="Halaman berikutnya"
            >
              <i className="bi bi-chevron-right" />
            </button>
          </li>
        </ul>
      </nav>
    </div>
  );
}
