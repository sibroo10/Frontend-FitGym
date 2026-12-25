import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  createAdminUser,
  getAdminUsers,
  patchAdminUser,
  updateAdminUser,
} from '../../api/admin';
import { getApiErrorMessage, getValidationErrors } from '../../api/client';
import Alert from '../../components/Alert';
import ConfirmModal from '../../components/ConfirmModal';
import DataTable from '../../components/DataTable';
import FormError from '../../components/FormError';
import FormModal from '../../components/FormModal';
import SearchFilter from '../../components/SearchFilter';
import { useAuth } from '../../context/AuthContext';
import { formatDate } from '../../utils/format';

const EMPTY_FORM = {
  name: '',
  email: '',
  phone: '',
  role: 'member',
  is_active: true,
  password: '',
  password_confirmation: '',
};

export default function AdminUsersPage() {
  const { user: currentUser } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const q = searchParams.get('q') || '';
  const role = searchParams.get('role') || '';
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

  const [toggleTarget, setToggleTarget] = useState(null);
  const [toggling, setToggling] = useState(false);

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
      const res = await getAdminUsers({
        q: q || undefined,
        role: role || undefined,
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
  }, [q, role, status, sort, dir, page]);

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
      email: row.email || '',
      phone: row.phone || '',
      role: row.role || 'member',
      is_active: Boolean(row.is_active),
      password: '',
      password_confirmation: '',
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
      email: form.email,
      phone: form.phone || null,
      role: form.role,
      is_active: Boolean(form.is_active),
    };

    if (!editing || form.password) {
      payload.password = form.password;
      payload.password_confirmation = form.password_confirmation;
    }

    try {
      const res = editing
        ? await updateAdminUser(editing.id, payload)
        : await createAdminUser(payload);
      setModalOpen(false);
      setFeedback({
        type: 'success',
        message: res.message || (editing ? 'Pengguna diperbarui.' : 'Pengguna ditambahkan.'),
      });
      fetchData();
    } catch (error) {
      setErrors(getValidationErrors(error));
      setFormError(getApiErrorMessage(error, 'Gagal menyimpan data pengguna.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleActive = async () => {
    if (!toggleTarget) return;
    setToggling(true);
    try {
      const nextActive = !toggleTarget.is_active;
      const res = await patchAdminUser(toggleTarget.id, { is_active: nextActive });
      setFeedback({
        type: 'success',
        message:
          res.message ||
          `Akun ${toggleTarget.name} berhasil ${nextActive ? 'diaktifkan' : 'dinonaktifkan'}.`,
      });
      setToggleTarget(null);
      fetchData();
    } catch (error) {
      setToggleTarget(null);
      setFeedback({ type: 'danger', message: getApiErrorMessage(error) });
    } finally {
      setToggling(false);
    }
  };

  const columns = [
    {
      key: 'name',
      label: 'Pengguna',
      sortable: true,
      render: (row) => (
        <div>
          <div className="fw-semibold">
            {row.name}
            {row.id === currentUser?.id && (
              <span className="badge badge-soft-info ms-2 rounded-pill">Anda</span>
            )}
          </div>
          <div className="small text-cosmic-muted">{row.email}</div>
        </div>
      ),
    },
    {
      key: 'phone',
      label: 'Telepon',
      render: (row) => row.phone || <span className="text-cosmic-muted">-</span>,
    },
    {
      key: 'role',
      label: 'Role',
      sortable: true,
      render: (row) => (
        <span
          className={`badge rounded-pill px-3 py-2 text-capitalize ${
            row.role === 'admin' ? 'badge-soft-warning' : 'badge-soft-info'
          }`}
        >
          {row.role}
        </span>
      ),
    },
    {
      key: 'is_active',
      label: 'Status',
      sortable: true,
      render: (row) => (
        <span
          className={`badge rounded-pill px-3 py-2 ${
            row.is_active ? 'badge-soft-success' : 'badge-soft-danger'
          }`}
        >
          {row.is_active ? 'Aktif' : 'Nonaktif'}
        </span>
      ),
    },
    {
      key: 'created_at',
      label: 'Terdaftar',
      sortable: true,
      render: (row) => <span className="small text-cosmic-muted">{formatDate(row.created_at)}</span>,
    },
    {
      key: 'actions',
      label: 'Aksi',
      headerClassName: 'text-end',
      className: 'text-end text-nowrap',
      render: (row) => {
        const isSelf = row.id === currentUser?.id;
        return (
          <div className="d-inline-flex gap-1">
            <button
              type="button"
              className="btn btn-sm btn-cosmic-ghost"
              onClick={() => openEdit(row)}
              title="Ubah pengguna"
            >
              <i className="bi bi-pencil-square" />
            </button>
            <button
              type="button"
              className={`btn btn-sm rounded-3 ${
                row.is_active ? 'btn-outline-warning' : 'btn-outline-success'
              }`}
              disabled={isSelf}
              onClick={() => setToggleTarget(row)}
              title={
                isSelf
                  ? 'Tidak dapat menonaktifkan akun sendiri'
                  : row.is_active
                    ? 'Nonaktifkan akun'
                    : 'Aktifkan akun'
              }
            >
              <i className={`bi ${row.is_active ? 'bi-person-slash' : 'bi-person-check'}`} />
            </button>
          </div>
        );
      },
    },
  ];

  return (
    <div>
      <div className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-2 mb-4">
        <div>
          <h1 className="h3 fw-bold mb-1">Kelola Pengguna</h1>
          <p className="text-cosmic-muted small mb-0">
            Tambah, ubah, aktifkan, atau nonaktifkan akun. Akun tidak dapat dihapus.
          </p>
        </div>
        <button type="button" className="btn btn-cosmic-primary px-3" onClick={openCreate}>
          <i className="bi bi-person-plus-fill me-2" />
          Tambah Pengguna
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
          placeholder="Cari nama, email, atau telepon..."
          onSearchChange={(value) => updateParams({ q: value, page: 1 })}
        >
          <select
            className="form-select"
            style={{ width: 'auto', minWidth: 140 }}
            value={role}
            onChange={(e) => updateParams({ role: e.target.value, page: 1 })}
            aria-label="Filter role pengguna"
          >
            <option value="">Semua Role</option>
            <option value="admin">Admin</option>
            <option value="member">Member</option>
          </select>
          <select
            className="form-select"
            style={{ width: 'auto', minWidth: 140 }}
            value={status}
            onChange={(e) => updateParams({ status: e.target.value, page: 1 })}
            aria-label="Filter status pengguna"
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
          emptyTitle="Pengguna tidak ditemukan"
          emptyDescription="Coba ubah kata kunci pencarian atau filter role/status."
        />
      </div>

      <FormModal
        show={modalOpen}
        title={editing ? 'Ubah Pengguna' : 'Tambah Pengguna'}
        loading={submitting}
        onClose={() => setModalOpen(false)}
      >
        <Alert type="danger" message={formError} onClose={() => setFormError('')} className="mb-3" />
        <form onSubmit={handleSubmit} noValidate>
          <div className="mb-3">
            <label htmlFor="user-name" className="form-label small fw-semibold">
              Nama Lengkap
            </label>
            <input
              id="user-name"
              type="text"
              className={`form-control ${errors.name ? 'is-invalid' : ''}`}
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              required
            />
            <FormError errors={errors} name="name" />
          </div>

          <div className="row g-3 mb-3">
            <div className="col-12 col-sm-6">
              <label htmlFor="user-email" className="form-label small fw-semibold">
                Email
              </label>
              <input
                id="user-email"
                type="email"
                className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                value={form.email}
                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                required
              />
              <FormError errors={errors} name="email" />
            </div>
            <div className="col-12 col-sm-6">
              <label htmlFor="user-phone" className="form-label small fw-semibold">
                Telepon <span className="text-cosmic-muted fw-normal">(opsional)</span>
              </label>
              <input
                id="user-phone"
                type="tel"
                className={`form-control ${errors.phone ? 'is-invalid' : ''}`}
                value={form.phone}
                onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
              />
              <FormError errors={errors} name="phone" />
            </div>
          </div>

          <div className="mb-3">
            <label htmlFor="user-role" className="form-label small fw-semibold">
              Role
            </label>
            <select
              id="user-role"
              className={`form-select ${errors.role ? 'is-invalid' : ''}`}
              value={form.role}
              disabled={editing?.id === currentUser?.id}
              onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}
            >
              <option value="member">Member</option>
              <option value="admin">Admin</option>
            </select>
            <FormError errors={errors} name="role" />
          </div>

          <div className="row g-3 mb-3">
            <div className="col-12 col-sm-6">
              <label htmlFor="user-password" className="form-label small fw-semibold">
                Password {editing && <span className="text-cosmic-muted fw-normal">(opsional)</span>}
              </label>
              <input
                id="user-password"
                type="password"
                className={`form-control ${errors.password ? 'is-invalid' : ''}`}
                value={form.password}
                onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
                placeholder={editing ? 'Kosongkan jika tetap' : 'Minimal 8 karakter'}
              />
              <FormError errors={errors} name="password" />
            </div>
            <div className="col-12 col-sm-6">
              <label htmlFor="user-password-confirm" className="form-label small fw-semibold">
                Konfirmasi Password
              </label>
              <input
                id="user-password-confirm"
                type="password"
                className={`form-control ${errors.password_confirmation ? 'is-invalid' : ''}`}
                value={form.password_confirmation}
                onChange={(e) => setForm((p) => ({ ...p, password_confirmation: e.target.value }))}
                placeholder="Ulangi password"
              />
              <FormError errors={errors} name="password_confirmation" />
            </div>
          </div>

          <div className="form-check form-switch mb-4">
            <input
              id="user-active"
              type="checkbox"
              className="form-check-input"
              checked={form.is_active}
              disabled={editing?.id === currentUser?.id}
              onChange={(e) => setForm((p) => ({ ...p, is_active: e.target.checked }))}
            />
            <label htmlFor="user-active" className="form-check-label small fw-semibold">
              Akun aktif (dapat login)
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
              {submitting ? 'Menyimpan...' : editing ? 'Simpan Perubahan' : 'Tambah Pengguna'}
            </button>
          </div>
        </form>
      </FormModal>

      <ConfirmModal
        show={Boolean(toggleTarget)}
        title={toggleTarget?.is_active ? 'Nonaktifkan Akun' : 'Aktifkan Akun'}
        message={
          toggleTarget?.is_active
            ? `Nonaktifkan akun "${toggleTarget?.name}"? Seluruh sesi login aktif pengguna ini akan langsung dicabut.`
            : `Aktifkan kembali akun "${toggleTarget?.name}" agar dapat login?`
        }
        confirmText={toggleTarget?.is_active ? 'Ya, Nonaktifkan' : 'Ya, Aktifkan'}
        confirmVariant={toggleTarget?.is_active ? 'warning' : 'success'}
        loading={toggling}
        onConfirm={handleToggleActive}
        onCancel={() => setToggleTarget(null)}
      />
    </div>
  );
}
