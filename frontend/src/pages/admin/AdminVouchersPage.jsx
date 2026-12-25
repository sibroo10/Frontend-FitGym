import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  createAdminVoucher,
  deleteAdminVoucher,
  getAdminVouchers,
  updateAdminVoucher,
} from '../../api/admin';
import { getApiErrorMessage, getValidationErrors } from '../../api/client';
import Alert from '../../components/Alert';
import ConfirmModal from '../../components/ConfirmModal';
import DataTable from '../../components/DataTable';
import FormError from '../../components/FormError';
import FormModal from '../../components/FormModal';
import SearchFilter from '../../components/SearchFilter';
import { formatDate, formatRupiah } from '../../utils/format';

const todayStr = () => new Date().toISOString().slice(0, 10);

const EMPTY_FORM = {
  code: '',
  type: 'percent',
  value: '',
  quota: '',
  valid_from: todayStr(),
  valid_until: todayStr(),
  is_active: true,
};

export default function AdminVouchersPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const q = searchParams.get('q') || '';
  const type = searchParams.get('type') || '';
  const status = searchParams.get('status') || '';
  const sort = searchParams.get('sort') || 'created_at';
  const dir = searchParams.get('dir') || 'desc';
  const page = Number(searchParams.get('page') || 1);

  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const updateParams = useCallback(
    (updates) => {
      const next = new URLSearchParams(searchParams);
      Object.entries(updates).forEach(([key, value]) => {
        if (value === '' || value === null || value === undefined) {
          next.delete(key);
        } else {
          next.set(key, String(value));
        }
      });
      setSearchParams(next, { replace: true });
    },
    [searchParams, setSearchParams]
  );

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getAdminVouchers({
        q: q || undefined,
        type: type || undefined,
        status: status || undefined,
        sort,
        dir,
        page,
        per_page: 10,
      });
      setRows(res.data || []);
      setMeta(res.meta || null);
    } catch (error) {
      setFeedback({ type: 'danger', message: getApiErrorMessage(error) });
    } finally {
      setLoading(false);
    }
  }, [q, type, status, sort, dir, page]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setErrors({});
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (row) => {
    setEditing(row);
    setForm({
      code: row.code || '',
      type: row.type || 'percent',
      value: row.value ?? '',
      quota: row.quota ?? '',
      valid_from: (row.valid_from || '').slice(0, 10),
      valid_until: (row.valid_until || '').slice(0, 10),
      is_active: Boolean(row.is_active),
    });
    setErrors({});
    setFormError('');
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setErrors({});
    setFormError('');

    const payload = {
      code: form.code.trim().toUpperCase(),
      type: form.type,
      value: form.value === '' ? '' : Number(form.value),
      quota: form.quota === '' ? '' : Number(form.quota),
      valid_from: form.valid_from,
      valid_until: form.valid_until,
      is_active: Boolean(form.is_active),
    };

    try {
      const res = editing
        ? await updateAdminVoucher(editing.id, payload)
        : await createAdminVoucher(payload);
      setModalOpen(false);
      setFeedback({
        type: 'success',
        message: res.message || (editing ? 'Voucher diperbarui.' : 'Voucher ditambahkan.'),
      });
      fetchData();
    } catch (error) {
      setErrors(getValidationErrors(error));
      setFormError(getApiErrorMessage(error, 'Gagal menyimpan voucher.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await deleteAdminVoucher(deleteTarget.id);
      setFeedback({ type: 'success', message: res.message || 'Voucher berhasil dihapus.' });
      setDeleteTarget(null);
      fetchData();
    } catch (error) {
      setDeleteTarget(null);
      setFeedback({ type: 'danger', message: getApiErrorMessage(error) });
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    {
      key: 'code',
      label: 'Kode',
      sortable: true,
      render: (row) => (
        <span className="badge badge-soft-warning rounded-2 px-2 py-1 font-monospace fw-bold">
          {row.code}
        </span>
      ),
    },
    {
      key: 'value',
      label: 'Diskon',
      sortable: true,
      render: (row) =>
        row.type === 'percent' ? `${row.value}%` : formatRupiah(row.value),
    },
    {
      key: 'quota',
      label: 'Kuota',
      sortable: true,
      render: (row) => (
        <span>
          <strong>{row.used_count}</strong> / {row.quota}
        </span>
      ),
    },
    {
      key: 'valid_until',
      label: 'Masa Berlaku',
      sortable: true,
      render: (row) => (
        <span className="small text-cosmic-muted text-nowrap">
          {formatDate(row.valid_from)} — {formatDate(row.valid_until)}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => {
        if (!row.is_active) {
          return <span className="badge rounded-pill badge-soft-secondary px-3 py-2">Nonaktif</span>;
        }
        if (row.used_count >= row.quota) {
          return <span className="badge rounded-pill badge-soft-danger px-3 py-2">Habis</span>;
        }
        return (
          <span
            className={`badge rounded-pill px-3 py-2 ${
              row.is_valid ? 'badge-soft-success' : 'badge-soft-warning'
            }`}
          >
            {row.is_valid ? 'Aktif' : 'Kedaluwarsa'}
          </span>
        );
      },
    },
    {
      key: 'actions',
      label: 'Aksi',
      headerClassName: 'text-end',
      className: 'text-end text-nowrap',
      render: (row) => (
        <div className="d-inline-flex gap-1">
          <button
            type="button"
            className="btn btn-sm btn-cosmic-ghost"
            onClick={() => openEdit(row)}
            title="Ubah voucher"
          >
            <i className="bi bi-pencil-square" />
          </button>
          <button
            type="button"
            className="btn btn-sm btn-outline-danger rounded-3"
            onClick={() => setDeleteTarget(row)}
            title="Hapus voucher"
          >
            <i className="bi bi-trash3" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-2 mb-4">
        <div>
          <h1 className="h3 fw-bold mb-1">Voucher Promo</h1>
          <p className="text-cosmic-muted small mb-0">
            Atur kode diskon persentase atau nominal beserta kuota dan masa berlaku.
          </p>
        </div>
        <button type="button" className="btn btn-cosmic-primary px-3" onClick={openCreate}>
          <i className="bi bi-plus-lg me-2" />
          Tambah Voucher
        </button>
      </div>

      <Alert
        type={feedback.type}
        message={feedback.message}
        onClose={() => setFeedback({ type: '', message: '' })}
        className="mb-3"
      />

      <div className="cosmic-card p-3 p-md-4">
        <SearchFilter
          searchValue={q}
          placeholder="Cari kode voucher..."
          onSearchChange={(value) => updateParams({ q: value, page: 1 })}
        >
          <select
            className="form-select"
            style={{ width: 'auto', minWidth: 140 }}
            value={type}
            onChange={(e) => updateParams({ type: e.target.value, page: 1 })}
            aria-label="Filter tipe voucher"
          >
            <option value="">Semua Tipe</option>
            <option value="percent">Persen (%)</option>
            <option value="fixed">Nominal (Rp)</option>
          </select>
          <select
            className="form-select"
            style={{ width: 'auto', minWidth: 150 }}
            value={status}
            onChange={(e) => updateParams({ status: e.target.value, page: 1 })}
            aria-label="Filter status voucher"
          >
            <option value="">Semua Status</option>
            <option value="active">Aktif</option>
            <option value="inactive">Nonaktif</option>
            <option value="expired">Kedaluwarsa</option>
            <option value="exhausted">Habis</option>
          </select>
        </SearchFilter>

        <DataTable
          columns={columns}
          data={rows}
          loading={loading}
          meta={meta}
          sort={sort}
          dir={dir}
          onSortChange={(nextSort, nextDir) => updateParams({ sort: nextSort, dir: nextDir, page: 1 })}
          onPageChange={(nextPage) => updateParams({ page: nextPage })}
          emptyTitle="Belum ada voucher"
          emptyDescription="Buat voucher promo baru untuk menarik minat member."
        />
      </div>

      <FormModal
        show={modalOpen}
        title={editing ? 'Ubah Voucher' : 'Tambah Voucher'}
        loading={submitting}
        onClose={() => setModalOpen(false)}
      >
        <Alert type="danger" message={formError} onClose={() => setFormError('')} className="mb-3" />
        <form onSubmit={handleSubmit} noValidate>
          <div className="mb-3">
            <label htmlFor="voucher-code" className="form-label small fw-semibold">
              Kode Voucher
            </label>
            <input
              id="voucher-code"
              type="text"
              className={`form-control text-uppercase ${errors.code ? 'is-invalid' : ''}`}
              value={form.code}
              onChange={(e) => setForm((p) => ({ ...p, code: e.target.value.toUpperCase() }))}
              placeholder="Contoh: HEMAT20"
              required
            />
            <FormError errors={errors} name="code" />
          </div>

          <div className="row g-3 mb-3">
            <div className="col-6">
              <label htmlFor="voucher-type" className="form-label small fw-semibold">
                Tipe Diskon
              </label>
              <select
                id="voucher-type"
                className={`form-select ${errors.type ? 'is-invalid' : ''}`}
                value={form.type}
                onChange={(e) => setForm((p) => ({ ...p, type: e.target.value }))}
              >
                <option value="percent">Persentase (%)</option>
                <option value="fixed">Nominal (Rp)</option>
              </select>
              <FormError errors={errors} name="type" />
            </div>
            <div className="col-6">
              <label htmlFor="voucher-value" className="form-label small fw-semibold">
                Nilai {form.type === 'percent' ? '(1–100%)' : '(Rp)'}
              </label>
              <input
                id="voucher-value"
                type="number"
                min="1"
                max={form.type === 'percent' ? '100' : undefined}
                className={`form-control ${errors.value ? 'is-invalid' : ''}`}
                value={form.value}
                onChange={(e) => setForm((p) => ({ ...p, value: e.target.value }))}
                placeholder={form.type === 'percent' ? '20' : '25000'}
                required
              />
              <FormError errors={errors} name="value" />
            </div>
          </div>

          <div className="mb-3">
            <label htmlFor="voucher-quota" className="form-label small fw-semibold">
              Kuota Pemakaian
              {editing && (
                <span className="text-cosmic-muted fw-normal">
                  {' '}
                  (minimal {editing.used_count} sesuai pemakaian)
                </span>
              )}
            </label>
            <input
              id="voucher-quota"
              type="number"
              min={editing ? editing.used_count || 1 : 1}
              className={`form-control ${errors.quota ? 'is-invalid' : ''}`}
              value={form.quota}
              onChange={(e) => setForm((p) => ({ ...p, quota: e.target.value }))}
              placeholder="50"
              required
            />
            <FormError errors={errors} name="quota" />
          </div>

          <div className="row g-3 mb-3">
            <div className="col-6">
              <label htmlFor="voucher-from" className="form-label small fw-semibold">
                Berlaku Mulai
              </label>
              <input
                id="voucher-from"
                type="date"
                className={`form-control ${errors.valid_from ? 'is-invalid' : ''}`}
                value={form.valid_from}
                onChange={(e) => setForm((p) => ({ ...p, valid_from: e.target.value }))}
                required
              />
              <FormError errors={errors} name="valid_from" />
            </div>
            <div className="col-6">
              <label htmlFor="voucher-until" className="form-label small fw-semibold">
                Berlaku Sampai
              </label>
              <input
                id="voucher-until"
                type="date"
                className={`form-control ${errors.valid_until ? 'is-invalid' : ''}`}
                value={form.valid_until}
                onChange={(e) => setForm((p) => ({ ...p, valid_until: e.target.value }))}
                required
              />
              <FormError errors={errors} name="valid_until" />
            </div>
          </div>

          <div className="form-check form-switch mb-4">
            <input
              id="voucher-active"
              type="checkbox"
              className="form-check-input"
              checked={form.is_active}
              onChange={(e) => setForm((p) => ({ ...p, is_active: e.target.checked }))}
            />
            <label htmlFor="voucher-active" className="form-check-label small fw-semibold">
              Voucher aktif
            </label>
          </div>

          <div className="d-flex justify-content-end gap-2">
            <button
              type="button"
              className="btn btn-cosmic-ghost"
              disabled={submitting}
              onClick={() => setModalOpen(false)}
            >
              Batal
            </button>
            <button type="submit" className="btn btn-cosmic-primary px-4" disabled={submitting}>
              {submitting ? 'Menyimpan...' : editing ? 'Simpan Perubahan' : 'Tambah Voucher'}
            </button>
          </div>
        </form>
      </FormModal>

      <ConfirmModal
        show={Boolean(deleteTarget)}
        title="Hapus Voucher"
        message={`Hapus voucher "${deleteTarget?.code}"? Voucher yang sudah dipakai transaksi tidak dapat dihapus.`}
        confirmText="Ya, Hapus"
        confirmVariant="danger"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
