import { useEffect } from 'react';

export default function ConfirmModal({
  show,
  title = 'Konfirmasi Tindakan',
  message = 'Apakah Anda yakin ingin melanjutkan tindakan ini?',
  confirmText = 'Ya, Lanjutkan',
  cancelText = 'Batal',
  confirmVariant = 'danger',
  loading = false,
  onConfirm,
  onCancel,
}) {
  useEffect(() => {
    if (!show) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !loading) {
        onCancel?.();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [show, loading, onCancel]);

  if (!show) return null;

  return (
    <>
      <div className="modal-backdrop fade show" />
      <div
        className="modal fade show d-block cosmic-modal"
        tabIndex="-1"
        role="dialog"
        aria-modal="true"
        onClick={() => !loading && onCancel?.()}
      >
        <div
          className="modal-dialog modal-dialog-centered"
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
                onClick={onCancel}
              />
            </div>
            <div className="modal-body">
              <p className="mb-0 text-cosmic-muted">{message}</p>
            </div>
            <div className="modal-footer border-top border-secondary-subtle">
              <button
                type="button"
                className="btn btn-cosmic-ghost"
                disabled={loading}
                onClick={onCancel}
              >
                {cancelText}
              </button>
              <button
                type="button"
                className={`btn btn-${confirmVariant} rounded-3 fw-semibold`}
                disabled={loading}
                onClick={onConfirm}
              >
                {loading && (
                  <span
                    className="spinner-border spinner-border-sm me-2"
                    aria-hidden="true"
                  />
                )}
                {confirmText}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
