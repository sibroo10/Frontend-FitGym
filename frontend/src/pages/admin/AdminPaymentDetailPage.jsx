import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  approveAdminPayment,
  getAdminPayment,
  rejectAdminPayment,
} from '../../api/admin';
import { getApiErrorMessage, getValidationErrors } from '../../api/client';
import Alert from '../../components/Alert';
import ConfirmModal from '../../components/ConfirmModal';
import FormError from '../../components/FormError';
import Loading from '../../components/Loading';
import PaymentProofPreview from '../../components/PaymentProofPreview';
import StatusBadge from '../../components/StatusBadge';
import { formatDate, formatDateTime, formatRupiah } from '../../utils/format';

export default function AdminPaymentDetailPage() {
  const { id } = useParams();
  const [payment, setPayment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  const [approveModal, setApproveModal] = useState(false);
  const [approving, setApproving] = useState(false);

  const [rejectReason, setRejectReason] = useState('');
  const [rejectErrors, setRejectErrors] = useState({});
  const [rejecting, setRejecting] = useState(false);

  const fetchPayment = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getAdminPayment(id);
      setPayment(res.data || null);
    } catch (err) {
      setFeedback({ type: 'danger', message: getApiErrorMessage(err) });
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchPayment();
  }, [fetchPayment]);

  const handleApprove = async () => {
    setApproving(true);
    try {
      const res = await approveAdminPayment(id);
      setApproveModal(false);
      setPayment(res.data || payment);
      setFeedback({
        type: 'success',
        message: res.message || 'Pembayaran berhasil disetujui dan membership telah dibuat.',
      });
    } catch (err) {
      setApproveModal(false);
      setFeedback({ type: 'danger', message: getApiErrorMessage(err) });
    } finally {
      setApproving(false);
    }
  };

  const handleReject = async (e) => {
    e.preventDefault();
    setRejectErrors({});
    setRejecting(true);
    try {
      const res = await rejectAdminPayment(id, rejectReason.trim());
      setPayment(res.data || payment);
      setRejectReason('');
      setFeedback({
        type: 'success',
        message: res.message || 'Pembayaran berhasil ditolak.',
      });
    } catch (err) {
      setRejectErrors(getValidationErrors(err));
      setFeedback({
        type: 'danger',
        message: getApiErrorMessage(err, 'Gagal menolak pembayaran.'),
      });
    } finally {
      setRejecting(false);
    }
  };

  if (loading) {
    return <Loading text="Memuat detail pembayaran..." />;
  }

  if (!payment) {
    return (
      <div className="cosmic-card p-4">
        <Alert
          type="danger"
          message={feedback.message || 'Data pembayaran tidak ditemukan.'}
          className="mb-3"
        />
        <Link to="/admin/payments" className="btn btn-cosmic-ghost">
          <i className="bi bi-arrow-left me-2" />
          Kembali ke Daftar Pembayaran
        </Link>
      </div>
    );
  }

  const isPending = payment.status === 'pending';

  return (
    <div>
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-4">
        <div className="d-flex align-items-center gap-2">
          <Link to="/admin/payments" className="btn btn-sm btn-cosmic-ghost">
            <i className="bi bi-arrow-left" />
          </Link>
          <div>
            <h1 className="h3 fw-bold mb-0">Validasi Pembayaran #{payment.id}</h1>
            <p className="text-cosmic-muted small mb-0">
              Diajukan oleh {payment.user?.name || 'Member'} pada{' '}
              {formatDateTime(payment.created_at)}
            </p>
          </div>
        </div>
        <StatusBadge status={payment.status} />
      </div>

      <Alert
        type={feedback.type}
        message={feedback.message}
        onClose={() => setFeedback({ type: '', message: '' })}
        className="mb-3"
      />

      <div className="row g-4">
        <div className="col-12 col-lg-6">
          <div className="cosmic-card p-4 mb-4">
            <h2 className="h6 fw-bold mb-3">Rincian Transaksi</h2>
            <dl className="row small mb-0 gy-2">
              <dt className="col-5 text-cosmic-muted">Member</dt>
              <dd className="col-7 fw-semibold">
                {payment.user?.name || '-'} ({payment.user?.email || '-'})
              </dd>

              <dt className="col-5 text-cosmic-muted">Paket</dt>
              <dd className="col-7">
                {payment.plan?.name || '-'} ({payment.plan?.duration_days || 0} hari)
              </dd>

              <dt className="col-5 text-cosmic-muted">Voucher</dt>
              <dd className="col-7">{payment.voucher?.code || '-'}</dd>

              <dt className="col-5 text-cosmic-muted">Harga Awal</dt>
              <dd className="col-7">{formatRupiah(payment.amount)}</dd>

              <dt className="col-5 text-cosmic-muted">Diskon</dt>
              <dd className="col-7 text-success">- {formatRupiah(payment.discount)}</dd>

              <dt className="col-5 text-cosmic-muted">Total Bayar</dt>
              <dd className="col-7 fw-bold text-cosmic-gold fs-6">
                {formatRupiah(payment.total)}
              </dd>

              <dt className="col-5 text-cosmic-muted">Validator</dt>
              <dd className="col-7">{payment.validator?.name || '-'}</dd>

              <dt className="col-5 text-cosmic-muted">Divalidasi Pada</dt>
              <dd className="col-7">{formatDateTime(payment.validated_at)}</dd>
            </dl>

            {payment.status === 'rejected' && payment.reject_reason && (
              <div className="mt-3 p-3 rounded-3 border border-danger border-opacity-50 bg-danger bg-opacity-10 small">
                <strong className="text-danger">Alasan Penolakan:</strong> {payment.reject_reason}
              </div>
            )}

            {payment.membership && (
              <div className="mt-3 p-3 rounded-3 border border-success border-opacity-50 bg-success bg-opacity-10 small">
                <strong className="text-success">Membership Aktif:</strong>{' '}
                {formatDate(payment.membership.start_date)} s.d.{' '}
                {formatDate(payment.membership.end_date)}
              </div>
            )}
          </div>

          {isPending && (
            <div className="cosmic-card p-4">
              <h2 className="h6 fw-bold mb-3">Tindakan Validasi</h2>
              <button
                type="button"
                className="btn btn-success w-100 rounded-3 fw-semibold py-2 mb-4"
                onClick={() => setApproveModal(true)}
                disabled={approving || rejecting}
              >
                <i className="bi bi-check-circle-fill me-2" />
                Setujui Pembayaran &amp; Aktifkan Membership
              </button>

              <form onSubmit={handleReject} noValidate>
                <label htmlFor="reject-reason" className="form-label small fw-semibold">
                  Alasan Penolakan (wajib jika menolak)
                </label>
                <textarea
                  id="reject-reason"
                  rows="3"
                  className={`form-control mb-1 ${rejectErrors.reject_reason ? 'is-invalid' : ''}`}
                  placeholder="Contoh: Nominal transfer tidak sesuai atau gambar bukti buram."
                  value={rejectReason}
                  onChange={(e) => {
                    setRejectReason(e.target.value);
                    if (rejectErrors.reject_reason) {
                      setRejectErrors((p) => ({ ...p, reject_reason: undefined }));
                    }
                  }}
                />
                <FormError errors={rejectErrors} name="reject_reason" />
                <button
                  type="submit"
                  className="btn btn-outline-danger w-100 rounded-3 fw-semibold mt-3"
                  disabled={rejecting || approving}
                >
                  {rejecting ? 'Menolak...' : 'Tolak Pembayaran'}
                </button>
              </form>
            </div>
          )}
        </div>

        <div className="col-12 col-lg-6">
          <div className="cosmic-card p-4 h-100">
            <h2 className="h6 fw-bold mb-3">Pratinjau Bukti Pembayaran (Blob Privat)</h2>
            <PaymentProofPreview paymentId={payment.id} hasProof={payment.has_proof} />
          </div>
        </div>
      </div>

      <ConfirmModal
        show={approveModal}
        title="Setujui Pembayaran"
        message={`Setujui pembayaran #${payment.id} dari ${payment.user?.name} sebesar ${formatRupiah(payment.total)}? Kuota voucher akan dipakai dan membership akan dibuat otomatis.`}
        confirmText="Ya, Setujui"
        confirmVariant="success"
        loading={approving}
        onConfirm={handleApprove}
        onCancel={() => setApproveModal(false)}
      />
    </div>
  );
}
