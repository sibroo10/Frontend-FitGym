import { useEffect } from 'react';

export default function FormModal({
  show,
  title,
  size = 'md',
  loading = false,
  onClose,
  children,
}) {
  useEffect(() => {
    if (!show) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !loading) {
        onClose?.();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [show, loading, onClose]);

  if (!show) return null;

  return (
    <>
      <div className="modal-backdrop fade show" />
      <div
        className="modal fade show d-block cosmic-modal"
        tabIndex="-1"
        role="dialog"
        aria-modal="true"
        onClick={() => !loading && onClose?.()}
      >
        <div
          className={`modal-dialog modal-dialog-centered modal-dialog-scrollable modal-${size}`}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="modal-content">
            <div className="modal-header border-bottom border-secondary-subtle">
              <h5 className="modal-title fw-bold">{title}</h5>
              <button
                type="button"
                className="btn-close"
                aria-label="Tutup"
                disabled={loading}
                onClick={onClose}
              />
            </div>
            <div className="modal-body">{children}</div>
          </div>
        </div>
      </div>
    </>
  );
}
