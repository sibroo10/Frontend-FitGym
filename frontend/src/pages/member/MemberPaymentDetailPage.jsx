import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { getApiErrorMessage } from '../../api/client';
import { getMyPayment } from '../../api/member';
import Alert from '../../components/Alert';
import Loading from '../../components/Loading';
import PaymentProofPreview from '../../components/PaymentProofPreview';
import StatusBadge from '../../components/StatusBadge';
import { formatDate, formatDateTime, formatRupiah } from '../../utils/format';

export default function MemberPaymentDetailPage() {
  const { id } = useParams();
  const location = useLocation();
  const [payment, setPayment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [flash, setFlash] = useState(location.state?.flash || '');

  useEffect(() => {
    let active = true;

    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await getMyPayment(id);
        if (active) setPayment(res.data || null);
      } catch (err) {
        if (active) setError(getApiErrorMessage(err));
      } finally {
        if (active) setLoading(false);
      }
    };

    load();
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return <Loading text="Memuat detail pembayaran..." />;
  }

  if (error || !payment) {
    return (
      <div className="cosmic-card p-4">
        <Alert type="danger" message={error || 'Transaksi tidak ditemukan.'} className="mb-3" />
        <Link to="/member/payments" className="btn btn-cosmic-ghost">
          <i className="bi bi-arrow-left me-2" />
          Kembali ke Riwayat
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-4">
        <div className="d-flex align-items-center gap-2">
          <Link to="/member/payments" className="btn btn-sm btn-cosmic-ghost">
            <i className="bi bi-arrow-left" />
          </Link>
          <div>
            <h1 className="h3 fw-bold mb-0">Detail Pembayaran #{payment.id}</h1>
            <p className="text-cosmic-muted small mb-0">
              Diajukan pada {formatDateTime(payment.created_at)}
            </p>
          </div>
        </div>
        <StatusBadge status={payment.status} />
      </div>

      <Alert type="success" message={flash} onClose={() => setFlash('')} className="mb-3" />

      {payment.status === 'rejected' && payment.reject_reason && (
        <Alert
          type="danger"
          message={
            <>
              <strong>Alasan Penolakan:</strong> {payment.reject_reason}
            </>
          }
          className="mb-4"
        />
      )}

      <div className="row g-4">
        <div className="col-12 col-lg-6">
          <div className="cosmic-card p-4 h-100">
            <h2 className="h6 fw-bold mb-3">Rincian Transaksi</h2>

            <dl className="row small mb-0 gy-2">
              <dt className="col-5 text-cosmic-muted">Paket</dt>
              <dd className="col-7 fw-semibold">
                {payment.plan?.name || '-'} ({payment.plan?.duration_days || 0} hari)
              </dd>

              <dt className="col-5 text-cosmic-muted">Voucher</dt>
              <dd className="col-7">{payment.voucher?.code || '-'}</dd>

              <dt className="col-5 text-cosmic-muted">Harga Awal</dt>
              <dd className="col-7">{formatRupiah(payment.amount)}</dd>

              <dt className="col-5 text-cosmic-muted">Diskon</dt>
              <dd className="col-7 text-success">- {formatRupiah(payment.discount)}</dd>

              <dt className="col-5 text-cosmic-muted">Total Bayar</dt>
              <dd className="col-7 fw-bold text-cosmic-gold fs-6">{formatRupiah(payment.total)}</dd>

              <dt className="col-5 text-cosmic-muted">Divalidasi Pada</dt>
              <dd className="col-7">{formatDateTime(payment.validated_at)}</dd>
            </dl>

            {payment.membership && (
              <div className="mt-4 p-3 rounded-3 border border-success border-opacity-50 bg-success bg-opacity-10">
                <div className="fw-bold small text-success mb-1">
                  <i className="bi bi-patch-check-fill me-1" />
                  Membership Terbit
                </div>
                <div className="small">
                  Masa aktif: <strong>{formatDate(payment.membership.start_date)}</strong> s.d.{' '}
                  <strong>{formatDate(payment.membership.end_date)}</strong>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="col-12 col-lg-6">
          <div className="cosmic-card p-4 h-100">
            <h2 className="h6 fw-bold mb-3">Bukti Pembayaran Privat</h2>
            <PaymentProofPreview paymentId={payment.id} hasProof={payment.has_proof} />
          </div>
        </div>
      </div>
    </div>
  );
}
