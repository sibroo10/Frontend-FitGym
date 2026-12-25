import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getApiErrorMessage, getValidationErrors } from '../../api/client';
import { checkVoucher, createMyPayment, getMemberPlan } from '../../api/member';
import Alert from '../../components/Alert';
import FormError from '../../components/FormError';
import Loading from '../../components/Loading';
import { formatRupiah } from '../../utils/format';

const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png'];
const MAX_FILE_BYTES = 3 * 1024 * 1024; // 3 MB sesuai backend

export default function MemberCheckoutPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [plan, setPlan] = useState(null);
  const [loadingPlan, setLoadingPlan] = useState(true);
  const [pageError, setPageError] = useState('');

  const [voucherInput, setVoucherInput] = useState('');
  const [checkingVoucher, setCheckingVoucher] = useState(false);
  const [voucherResult, setVoucherResult] = useState(null);
  const [voucherFeedback, setVoucherFeedback] = useState({ type: '', message: '' });

  const [proofFile, setProofFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [fileError, setFileError] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    let active = true;

    const loadPlan = async () => {
      setLoadingPlan(true);
      setPageError('');
      try {
        const res = await getMemberPlan(id);
        if (active) setPlan(res.data || null);
      } catch (err) {
        if (active) setPageError(getApiErrorMessage(err, 'Paket membership tidak ditemukan.'));
      } finally {
        if (active) setLoadingPlan(false);
      }
    };

    loadPlan();
    return () => {
      active = false;
    };
  }, [id]);

  // Cleanup object URL preview saat file berubah atau unmount
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleCheckVoucher = async () => {
    const code = voucherInput.trim().toUpperCase();
    if (!code) {
      setVoucherResult(null);
      setVoucherFeedback({ type: 'warning', message: 'Masukkan kode voucher terlebih dahulu.' });
      return;
    }

    setCheckingVoucher(true);
    setVoucherFeedback({ type: '', message: '' });
    try {
      const res = await checkVoucher({ code, plan_id: Number(id) });
      setVoucherResult(res.data);
      setVoucherFeedback({
        type: 'success',
        message: res.message || `Voucher ${code} berhasil diterapkan!`,
      });
    } catch (err) {
      setVoucherResult(null);
      setVoucherFeedback({
        type: 'danger',
        message: getApiErrorMessage(err, 'Voucher tidak valid atau tidak dapat digunakan.'),
      });
    } finally {
      setCheckingVoucher(false);
    }
  };

  const handleClearVoucher = () => {
    setVoucherInput('');
    setVoucherResult(null);
    setVoucherFeedback({ type: '', message: '' });
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0] || null;
    setFileError('');
    setErrors((prev) => ({ ...prev, proof_file: undefined }));

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }

    if (!file) {
      setProofFile(null);
      return;
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      setProofFile(null);
      setFileError('Format bukti pembayaran hanya boleh JPG, JPEG, atau PNG.');
      e.target.value = '';
      return;
    }

    if (file.size > MAX_FILE_BYTES) {
      setProofFile(null);
      setFileError('Ukuran file maksimal 3 MB.');
      e.target.value = '';
      return;
    }

    setProofFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    setErrors({});

    if (!proofFile) {
      setErrors({ proof_file: ['Bukti pembayaran wajib diunggah.'] });
      return;
    }

    const formData = new FormData();
    formData.append('plan_id', String(plan.id));
    if (voucherResult?.code) {
      formData.append('voucher_code', voucherResult.code);
    } else if (voucherInput.trim()) {
      formData.append('voucher_code', voucherInput.trim().toUpperCase());
    }
    formData.append('proof_file', proofFile);

    setSubmitting(true);
    try {
      const res = await createMyPayment(formData);
      const createdId = res.data?.id;
      navigate(createdId ? `/member/payments/${createdId}` : '/member/payments', {
        replace: true,
        state: { flash: res.message || 'Pembayaran berhasil diajukan.' },
      });
    } catch (err) {
      setErrors(getValidationErrors(err));
      setSubmitError(getApiErrorMessage(err, 'Gagal mengajukan pembayaran.'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingPlan) {
    return <Loading text="Memuat detail paket..." />;
  }

  if (pageError || !plan) {
    return (
      <div className="cosmic-card p-4">
        <Alert type="danger" message={pageError || 'Paket tidak tersedia.'} className="mb-3" />
        <Link to="/member/plans" className="btn btn-cosmic-ghost">
          <i className="bi bi-arrow-left me-2" />
          Kembali ke Daftar Paket
        </Link>
      </div>
    );
  }

  const amount = voucherResult ? voucherResult.amount : plan.price;
  const discount = voucherResult ? voucherResult.discount : 0;
  const total = voucherResult ? voucherResult.total : plan.price;

  return (
    <div>
      <div className="d-flex align-items-center gap-2 mb-4">
        <Link to="/member/plans" className="btn btn-sm btn-cosmic-ghost">
          <i className="bi bi-arrow-left" />
        </Link>
        <div>
          <h1 className="h3 fw-bold mb-0">Checkout Paket</h1>
          <p className="text-cosmic-muted small mb-0">
            Terapkan voucher (opsional) lalu unggah bukti transfer pembayaran Anda.
          </p>
        </div>
      </div>

      <Alert
        type="danger"
        message={submitError}
        onClose={() => setSubmitError('')}
        className="mb-3"
      />

      <div className="row g-4">
        {/* Form Checkout */}
        <div className="col-12 col-lg-7">
          <form className="cosmic-card p-4" onSubmit={handleSubmit} noValidate>
            <h2 className="h6 fw-bold mb-3">1. Kode Voucher Promo (Opsional)</h2>
            <div className="input-group mb-2">
              <input
                type="text"
                className="form-control text-uppercase"
                placeholder="Masukkan kode voucher"
                value={voucherInput}
                onChange={(e) => setVoucherInput(e.target.value.toUpperCase())}
                disabled={checkingVoucher || submitting}
              />
              {voucherResult && (
                <button
                  type="button"
                  className="btn btn-cosmic-ghost"
                  onClick={handleClearVoucher}
                  disabled={submitting}
                  title="Hapus voucher"
                >
                  <i className="bi bi-x-lg" />
                </button>
              )}
              <button
                type="button"
                className="btn btn-cosmic-gold px-3"
                onClick={handleCheckVoucher}
                disabled={checkingVoucher || submitting}
              >
                {checkingVoucher ? 'Cek...' : 'Cek Voucher'}
              </button>
            </div>
            <FormError errors={errors} name="voucher_code" />
            <Alert
              type={voucherFeedback.type}
              message={voucherFeedback.message}
              onClose={() => setVoucherFeedback({ type: '', message: '' })}
              className="mt-2 mb-0"
            />

            <hr className="border-secondary-subtle my-4" />

            <h2 className="h6 fw-bold mb-2">2. Unggah Bukti Pembayaran</h2>
            <p className="small text-cosmic-muted mb-3">
              Format yang diterima server: <strong>JPG, JPEG, atau PNG</strong> (maksimal{' '}
              <strong>3 MB</strong>).
            </p>
            <input
              id="proof-file"
              type="file"
              accept=".jpg,.jpeg,.png,image/jpeg,image/png"
              className={`form-control ${errors.proof_file || fileError ? 'is-invalid' : ''}`}
              onChange={handleFileChange}
              disabled={submitting}
            />
            {fileError && <div className="invalid-feedback d-block">{fileError}</div>}
            <FormError errors={errors} name="proof_file" />

            {previewUrl && (
              <div className="mt-3 p-2 rounded-3 border border-secondary-subtle bg-black bg-opacity-25 text-center">
                <div className="small text-cosmic-muted mb-2">
                  Pratinjau: {proofFile?.name} ({Math.round((proofFile?.size || 0) / 1024)} KB)
                </div>
                <img
                  src={previewUrl}
                  alt="Pratinjau bukti pembayaran"
                  className="img-fluid rounded-2"
                  style={{ maxHeight: 300, objectFit: 'contain' }}
                />
              </div>
            )}

            <button
              type="submit"
              className="btn btn-cosmic-primary w-100 py-2 mt-4"
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
                  Mengirim Pembayaran...
                </>
              ) : (
                <>
                  <i className="bi bi-send-fill me-2" />
                  Ajukan Pembayaran
                </>
              )}
            </button>
          </form>
        </div>

        {/* Ringkasan Harga */}
        <div className="col-12 col-lg-5">
          <div className="cosmic-card p-4">
            <h2 className="h6 fw-bold mb-3">Ringkasan Pembayaran</h2>
            <div className="p-3 rounded-3 border border-secondary-subtle mb-3">
              <div className="fw-bold">{plan.name}</div>
              <div className="small text-cosmic-muted">Durasi: {plan.duration_days} hari</div>
            </div>

            <div className="d-flex justify-content-between small mb-2">
              <span className="text-cosmic-muted">Harga Paket</span>
              <span>{formatRupiah(amount)}</span>
            </div>
            <div className="d-flex justify-content-between small mb-3">
              <span className="text-cosmic-muted">
                Diskon {voucherResult ? `(${voucherResult.code})` : ''}
              </span>
              <span className={discount > 0 ? 'text-success fw-semibold' : ''}>
                - {formatRupiah(discount)}
              </span>
            </div>
            <hr className="border-secondary-subtle" />
            <div className="d-flex justify-content-between align-items-center">
              <span className="fw-bold">Total Bayar</span>
              <span className="h4 fw-bold text-cosmic-gold mb-0">{formatRupiah(total)}</span>
            </div>
            <p className="small text-cosmic-muted mt-3 mb-0">
              <i className="bi bi-shield-check text-cosmic-gold me-1" />
              Harga dan diskon akhir akan dihitung ulang secara aman oleh server saat pengiriman.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
