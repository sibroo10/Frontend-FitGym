import { useEffect, useState } from 'react';
import { getApiErrorMessage } from '../api/client';
import { getPaymentProofBlob } from '../api/member';
import Alert from './Alert';
import Loading from './Loading';

/**
 * Mengambil bukti pembayaran privat sebagai Blob dengan Bearer token
 * lalu menampilkannya lewat Object URL (dibersihkan saat unmount).
 */
export default function PaymentProofPreview({ paymentId, hasProof = true }) {
  const [objectUrl, setObjectUrl] = useState(null);
  const [mimeType, setMimeType] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!paymentId || !hasProof) return undefined;

    let active = true;
    let createdUrl = null;

    const loadProof = async () => {
      setLoading(true);
      setError('');
      try {
        const blob = await getPaymentProofBlob(paymentId);
        if (!active) return;
        createdUrl = URL.createObjectURL(blob);
        setMimeType(blob.type || 'image/jpeg');
        setObjectUrl(createdUrl);
      } catch (err) {
        if (active) {
          setError(getApiErrorMessage(err, 'Gagal memuat bukti pembayaran.'));
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadProof();

    return () => {
      active = false;
      if (createdUrl) {
        URL.revokeObjectURL(createdUrl);
      }
    };
  }, [paymentId, hasProof]);

  if (!hasProof) {
    return (
      <div className="p-4 rounded-3 border border-secondary-subtle text-center text-cosmic-muted small">
        Bukti pembayaran belum tersedia.
      </div>
    );
  }

  if (loading) {
    return <Loading text="Memuat bukti pembayaran privat..." />;
  }

  if (error) {
    return <Alert type="danger" message={error} />;
  }

  if (!objectUrl) return null;

  return (
    <div>
      {mimeType.startsWith('image/') ? (
        <div className="rounded-3 overflow-hidden border border-secondary-subtle bg-black bg-opacity-25 text-center p-2">
          <img
            src={objectUrl}
            alt={`Bukti pembayaran #${paymentId}`}
            className="img-fluid rounded-2"
            style={{ maxHeight: 460, objectFit: 'contain' }}
          />
        </div>
      ) : (
        <div className="p-4 rounded-3 border border-secondary-subtle text-center">
          <i className="bi bi-file-earmark-text fs-1 text-cosmic-gold d-block mb-2" />
          <p className="small text-cosmic-muted mb-3">
            Pratinjau langsung tidak tersedia untuk format file ini.
          </p>
          <a
            href={objectUrl}
            target="_blank"
            rel="noreferrer"
            className="btn btn-sm btn-cosmic-gold"
          >
            <i className="bi bi-box-arrow-up-right me-1" />
            Buka File
          </a>
        </div>
      )}
      <div className="d-flex justify-content-end mt-2">
        <a
          href={objectUrl}
          download={`bukti-pembayaran-${paymentId}`}
          className="btn btn-sm btn-cosmic-ghost"
        >
          <i className="bi bi-download me-1" />
          Unduh Bukti
        </a>
      </div>
    </div>
  );
}
