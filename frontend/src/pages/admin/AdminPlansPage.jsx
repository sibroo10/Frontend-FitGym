import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  createAdminPlan,
  deleteAdminPlan,
  getAdminPlans,
  updateAdminPlan,
} from '../../api/admin';
import { getApiErrorMessage, getValidationErrors } from '../../api/client';
import Alert from '../../components/Alert';
import ConfirmModal from '../../components/ConfirmModal';
import DataTable from '../../components/DataTable';
import FormError from '../../components/FormError';
import FormModal from '../../components/FormModal';
import SearchFilter from '../../components/SearchFilter';
import { formatRupiah } from '../../utils/format';

const EMPTY_FORM = {
  name: '',
  duration_days: '',
  price: '',
  description: '',
  is_active: true,
};

export default function AdminPlansPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const q = searchParams.get('q') || '';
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
      const res = await getAdminPlans({
        q: q || undefined,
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
  }, [q, status, sort, dir, page]);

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
      name: row.name || '',
      duration_days: row.duration_days ?? '',
      price: row.price ?? '',
      description: row.description || '',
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
      name: form.name,
      duration_days: form.duration_days === '' ? '' : Number(form.duration_days),
      price: form.price === '' ? '' : Number(form.price),
      description: form.description || null,
      is_active: Boolean(form.is_active),
    };

    try {
      const res = editing
        ? await updateAdminPlan(editing.id, payload)
        : await createAdminPlan(payload);
      setModalOpen(false);
      setFeedback({
        type: 'success',
        message: res.message || (editing ? 'Paket diperbarui.' : 'Paket ditambahkan.'),
      });
      fetchData();
    } catch (error) {
      setErrors(getValidationErrors(error));
      setFormError(getApiErrorMessage(error, 'Gagal menyimpan paket membership.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await deleteAdminPlan(deleteTarget.id);
      setFeedback({ type: 'success', message: res.message || 'Paket berhasil dihapus.' });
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
      key: 'name',
      label: 'Nama Paket',
      sortable: true,
      render: (row) => (
        <div>
          <div className="fw-semibold">{row.name}</div>
          {row.description && (
            <div className="small text-cosmic-muted text-truncate" style={{ maxWidth: 280 }}>
              {row.description}
            </div>
          )}
        </div>
      ),
    },
    {
      key: 'duration_days',
      label: 'Durasi',
      sortable: true,
      render: (row) => `${row.duration_days} hari`,
    },
    {
      key: 'price',
      label: 'Harga',
      sortable: true,
      render: (row) => <span className="fw-semibold text-cosmic-gold">{formatRupiah(row.price)}</span>,
    },
    {
      key: 'is_active',
      label: 'Status',
      sortable: true,
      render: (row) => (
        <span
          className={`badge rounded-pill px-3 py-2 ${
            row.is_active ? 'badge-soft-success' : 'badge-soft-secondary'
          }`}
        >
          {row.is_active ? 'Aktif' : 'Nonaktif'}
        </span>
      ),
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
            title="Ubah paket"
          >
            <i className="bi bi-pencil-square" />
          </button>
          <button
            type="button"
            className="btn btn-sm btn-outline-danger rounded-3"
            onClick={() => setDeleteTarget(row)}
            title="Hapus paket"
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
          <h1 className="h3 fw-bold mb-1">Paket Membership</h1>
          <p className="text-cosmic-muted small mb-0">
            Kelola daftar paket, durasi, harga, dan ketersediaannya.
          </p>
        </div>
        <button type="button" className="btn btn-cosmic-primary px-3" onClick={openCreate}>
          <i className="bi bi-plus-lg me-2" />
          Tambah Paket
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
          placeholder="Cari nama paket..."
          onSearchChange={(value) => updateParams({ q: value, page: 1 })}
        >
          <select
            className="form-select"
            style={{ width: 'auto', minWidth: 150 }}
            value={status}
            onChange={(e) => updateParams({ status: e.target.value, page: 1 })}
            aria-label="Filter status paket"
          >
            <option value="">Semua Status</option>
            <option value="active">Aktif</option>
            <option value="inactive">Nonaktif</option>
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
          emptyTitle="Belum ada paket membership"
          emptyDescription="Tambahkan paket membership pertama agar member bisa berlangganan."
        />
      </div>

      <FormModal
        show={modalOpen}
        title={editing ? 'Ubah Paket Membership' : 'Tambah Paket Membership'}
        loading={submitting}
        onClose={() => setModalOpen(false)}
      >
        <Alert type="danger" message={formError} onClose={() => setFormError('')} className="mb-3" />
        <form onSubmit={handleSubmit} noValidate>
          <div className="mb-3">
            <label htmlFor="plan-name" className="form-label small fw-semibold">
              Nama Paket
            </label>
            <input
              id="plan-name"
              type="text"
              className={`form-control ${errors.name ? 'is-invalid' : ''}`}
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              placeholder="Contoh: Paket Bulanan Pro"
              required
            />
            <FormError errors={errors} name="name" />
          </div>

          <div className="row g-3 mb-3">
            <div className="col-6">
              <label htmlFor="plan-duration" className="form-label small fw-semibold">
                Durasi (hari)
              </label>
              <input
                id="plan-duration"
                type="number"
                min="1"
                max="3650"
                className={`form-control ${errors.duration_days ? 'is-invalid' : ''}`}
                value={form.duration_days}
                onChange={(e) => setForm((p) => ({ ...p, duration_days: e.target.value }))}
                placeholder="30"
                required
              />
              <FormError errors={errors} name="duration_days" />
            </div>
            <div className="col-6">
              <label htmlFor="plan-price" className="form-label small fw-semibold">
                Harga (Rp)
              </label>
              <input
                id="plan-price"
                type="number"
                min="0"
                className={`form-control ${errors.price ? 'is-invalid' : ''}`}
                value={form.price}
                onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))}
                placeholder="150000"
                required
              />
              <FormError errors={errors} name="price" />
            </div>
          </div>

          <div className="mb-3">
            <label htmlFor="plan-desc" className="form-label small fw-semibold">
              Deskripsi <span className="text-cosmic-muted fw-normal">(opsional)</span>
            </label>
            <textarea
              id="plan-desc"
              rows="3"
              className={`form-control ${errors.description ? 'is-invalid' : ''}`}
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              placeholder="Fasilitas dan keunggulan paket..."
            />
            <FormError errors={errors} name="description" />
          </div>

          <div className="form-check form-switch mb-4">
            <input
              id="plan-active"
              type="checkbox"
              className="form-check-input"
              checked={form.is_active}
              onChange={(e) => setForm((p) => ({ ...p, is_active: e.target.checked }))}
            />
            <label htmlFor="plan-active" className="form-check-label small fw-semibold">
              Paket aktif (tampil di halaman member)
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
              {submitting ? 'Menyimpan...' : editing ? 'Simpan Perubahan' : 'Tambah Paket'}
            </button>
          </div>
        </form>
      </FormModal>

      <ConfirmModal
        show={Boolean(deleteTarget)}
        title="Hapus Paket Membership"
        message={`Hapus paket "${deleteTarget?.name}"? Paket yang sudah dipakai transaksi tidak dapat dihapus dan hanya bisa dinonaktifkan.`}
        confirmText="Ya, Hapus"
        confirmVariant="danger"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
