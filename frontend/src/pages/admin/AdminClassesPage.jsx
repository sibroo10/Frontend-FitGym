import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  createAdminClass,
  deleteAdminClass,
  getAdminClassBookings,
  getAdminClasses,
  markBookingAttended,
  updateAdminClass,
} from '../../api/admin';
import { getApiErrorMessage, getValidationErrors } from '../../api/client';
import Alert from '../../components/Alert';
import ConfirmModal from '../../components/ConfirmModal';
import DataTable from '../../components/DataTable';
import EmptyState from '../../components/EmptyState';
import FormError from '../../components/FormError';
import FormModal from '../../components/FormModal';
import Loading from '../../components/Loading';
import SearchFilter from '../../components/SearchFilter';
import StatusBadge from '../../components/StatusBadge';
import { formatDateTime } from '../../utils/format';

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const MAX_IMAGE_BYTES = 2 * 1024 * 1024; // 2 MB

const EMPTY_FORM = {
  name: '',
  trainer_name: '',
  description: '',
  starts_at: '',
  duration_minutes: 60,
  capacity: 15,
  is_active: true,
  remove_image: false,
};

function toDateTimeLocal(isoString) {
  if (!isoString) return '';
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

export default function AdminClassesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const q = searchParams.get('q') || '';
  const status = searchParams.get('status') || '';
  const sort = searchParams.get('sort') || 'starts_at';
  const dir = searchParams.get('dir') || 'asc';
  const page = Number(searchParams.get('page') || 1);

  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  // Form Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [fileError, setFileError] = useState('');
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Delete Confirm
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Participants Modal
  const [participantsClass, setParticipantsClass] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [loadingBookings, setLoadingBookings] = useState(false);
  const [bookingError, setBookingError] = useState('');
  const [attendingId, setAttendingId] = useState(null);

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

  const fetchClasses = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getAdminClasses({
        q: q || undefined,
        status: status || undefined,
        sort,
        dir,
        page,
        per_page: 10,
      });
      setRows(res.data || []);
      setMeta(res.meta || null);
    } catch (err) {
      setFeedback({ type: 'danger', message: getApiErrorMessage(err) });
    } finally {
      setLoading(false);
    }
  }, [q, status, sort, dir, page]);

  useEffect(() => {
    fetchClasses();
  }, [fetchClasses]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const clearImageSelection = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setImageFile(null);
    setFileError('');
  };

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    clearImageSelection();
    setErrors({});
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (row) => {
    setEditing(row);
    setForm({
      name: row.name || '',
      trainer_name: row.trainer_name || '',
      description: row.description || '',
      starts_at: toDateTimeLocal(row.starts_at),
      duration_minutes: row.duration_minutes ?? 60,
      capacity: row.capacity ?? 15,
      is_active: Boolean(row.is_active),
      remove_image: false,
    });
    clearImageSelection();
    setErrors({});
    setFormError('');
    setModalOpen(true);
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0] || null;
    clearImageSelection();
    setErrors((p) => ({ ...p, image_file: undefined }));

    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setFileError('Format gambar kelas harus JPG, JPEG, PNG, atau WEBP.');
      e.target.value = '';
      return;
    }

    if (file.size > MAX_IMAGE_BYTES) {
      setFileError('Ukuran gambar kelas maksimal 2 MB.');
      e.target.value = '';
      return;
    }

    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setForm((p) => ({ ...p, remove_image: false }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setErrors({});
    setFormError('');

    const formData = new FormData();
    formData.append('name', form.name);
    formData.append('trainer_name', form.trainer_name);
    formData.append('description', form.description || '');
    formData.append('starts_at', form.starts_at);
    formData.append('duration_minutes', String(form.duration_minutes));
    formData.append('capacity', String(form.capacity));
    formData.append('is_active', form.is_active ? '1' : '0');
    if (imageFile) {
      formData.append('image_file', imageFile);
    }
    if (editing && form.remove_image) {
      formData.append('remove_image', '1');
    }

    try {
      const res = editing
        ? await updateAdminClass(editing.id, formData)
        : await createAdminClass(formData);
      setModalOpen(false);
      clearImageSelection();
      setFeedback({
        type: 'success',
        message: res.message || (editing ? 'Kelas diperbarui.' : 'Kelas ditambahkan.'),
      });
      fetchClasses();
    } catch (err) {
      setErrors(getValidationErrors(err));
      setFormError(getApiErrorMessage(err, 'Gagal menyimpan data kelas.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await deleteAdminClass(deleteTarget.id);
      setDeleteTarget(null);
      setFeedback({ type: 'success', message: res.message || 'Kelas berhasil dihapus.' });
      fetchClasses();
    } catch (err) {
      setDeleteTarget(null);
      setFeedback({ type: 'danger', message: getApiErrorMessage(err) });
    } finally {
      setDeleting(false);
    }
  };

  const openParticipants = async (gymClass) => {
    setParticipantsClass(gymClass);
    setBookingError('');
    setLoadingBookings(true);
    try {
      const res = await getAdminClassBookings(gymClass.id, { per_page: 100 });
      setBookings(res.data || []);
    } catch (err) {
      setBookingError(getApiErrorMessage(err));
    } finally {
      setLoadingBookings(false);
    }
  };

  const handleMarkAttended = async (booking) => {
    setAttendingId(booking.id);
    setBookingError('');
    try {
      await markBookingAttended(booking.id);
      setBookings((prev) =>
        prev.map((item) =>
          item.id === booking.id ? { ...item, status: 'attended' } : item
        )
      );
    } catch (err) {
      setBookingError(getApiErrorMessage(err));
    } finally {
      setAttendingId(null);
    }
  };

  const columns = [
    {
      key: 'name',
      label: 'Kelas',
      sortable: true,
      render: (row) => (
        <div className="d-flex align-items-center gap-3">
          {row.image_url ? (
            <img
              src={row.image_url}
              alt={row.name}
              className="rounded-3 object-fit-cover flex-shrink-0"
              style={{ width: 52, height: 52 }}
            />
          ) : (
            <div
              className="rounded-3 d-inline-flex align-items-center justify-content-center flex-shrink-0"
              style={{
                width: 52,
                height: 52,
                background: 'rgba(255, 209, 102, 0.14)',
                color: 'var(--fg-gold)',
              }}
            >
              <i className="bi bi-calendar2-week fs-5" />
            </div>
          )}
          <div>
            <div className="fw-semibold">{row.name}</div>
            <div className="small text-cosmic-muted">{row.trainer_name}</div>
          </div>
        </div>
      ),
    },
    {
      key: 'starts_at',
      label: 'Jadwal & Durasi',
      sortable: true,
      render: (row) => (
        <div>
          <div className="small fw-semibold">{formatDateTime(row.starts_at)}</div>
          <div className="small text-cosmic-muted">{row.duration_minutes} menit</div>
        </div>
      ),
    },
    {
      key: 'capacity',
      label: 'Kuota',
      sortable: true,
      render: (row) => (
        <span className="small">
          <strong>{row.occupied_quota ?? 0}</strong> / {row.capacity}
          <span className="text-cosmic-muted d-block">
            Sisa {row.remaining_quota ?? row.capacity}
          </span>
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
            className="btn btn-sm btn-cosmic-gold"
            onClick={() => openParticipants(row)}
            title="Lihat peserta"
          >
            <i className="bi bi-people-fill me-1" />
            Peserta
          </button>
          <button
            type="button"
            className="btn btn-sm btn-cosmic-ghost"
            onClick={() => openEdit(row)}
            title="Ubah kelas"
          >
            <i className="bi bi-pencil-square" />
          </button>
          <button
            type="button"
            className="btn btn-sm btn-outline-danger rounded-3"
            onClick={() => setDeleteTarget(row)}
            title="Hapus kelas"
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
          <h1 className="h3 fw-bold mb-1">Kelas Gym</h1>
          <p className="text-cosmic-muted small mb-0">
            Kelola jadwal kelas, pelatih, kapasitas, gambar, dan kehadiran peserta.
          </p>
        </div>
        <button type="button" className="btn btn-cosmic-primary px-3" onClick={openCreate}>
          <i className="bi bi-plus-lg me-2" />
          Tambah Kelas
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
          placeholder="Cari nama kelas atau pelatih..."
          onSearchChange={(value) => updateParams({ q: value, page: 1 })}
        >
          <select
            className="form-select"
            style={{ width: 'auto', minWidth: 150 }}
            value={status}
            onChange={(e) => updateParams({ status: e.target.value, page: 1 })}
            aria-label="Filter status kelas"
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
          emptyTitle="Belum ada kelas gym"
          emptyDescription="Tambahkan kelas pertama agar member dapat melakukan booking."
        />
      </div>

      {/* Modal Tambah / Ubah Kelas */}
      <FormModal
        show={modalOpen}
        title={editing ? 'Ubah Kelas Gym' : 'Tambah Kelas Gym'}
        size="lg"
        loading={submitting}
        onClose={() => {
          setModalOpen(false);
          clearImageSelection();
        }}
      >
        <Alert type="danger" message={formError} onClose={() => setFormError('')} className="mb-3" />
        <form onSubmit={handleSubmit} noValidate>
          <div className="row g-3 mb-3">
            <div className="col-12 col-md-6">
              <label htmlFor="cls-name" className="form-label small fw-semibold">
                Nama Kelas
              </label>
              <input
                id="cls-name"
                type="text"
                className={`form-control ${errors.name ? 'is-invalid' : ''}`}
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="Contoh: Cosmic Flow Yoga"
                required
              />
              <FormError errors={errors} name="name" />
            </div>
            <div className="col-12 col-md-6">
              <label htmlFor="cls-trainer" className="form-label small fw-semibold">
                Nama Pelatih
              </label>
              <input
                id="cls-trainer"
                type="text"
                className={`form-control ${errors.trainer_name ? 'is-invalid' : ''}`}
                value={form.trainer_name}
                onChange={(e) => setForm((p) => ({ ...p, trainer_name: e.target.value }))}
                placeholder="Contoh: Coach Rina"
                required
              />
              <FormError errors={errors} name="trainer_name" />
            </div>
          </div>

          <div className="row g-3 mb-3">
            <div className="col-12 col-md-6">
              <label htmlFor="cls-start" className="form-label small fw-semibold">
                Jadwal Mulai
              </label>
              <input
                id="cls-start"
                type="datetime-local"
                className={`form-control ${errors.starts_at ? 'is-invalid' : ''}`}
                value={form.starts_at}
                onChange={(e) => setForm((p) => ({ ...p, starts_at: e.target.value }))}
                required
              />
              <FormError errors={errors} name="starts_at" />
            </div>
            <div className="col-6 col-md-3">
              <label htmlFor="cls-duration" className="form-label small fw-semibold">
                Durasi (menit)
              </label>
              <input
                id="cls-duration"
                type="number"
                min="1"
                max="480"
                className={`form-control ${errors.duration_minutes ? 'is-invalid' : ''}`}
                value={form.duration_minutes}
                onChange={(e) => setForm((p) => ({ ...p, duration_minutes: e.target.value }))}
                required
              />
              <FormError errors={errors} name="duration_minutes" />
            </div>
            <div className="col-6 col-md-3">
              <label htmlFor="cls-capacity" className="form-label small fw-semibold">
                Kapasitas
              </label>
              <input
                id="cls-capacity"
                type="number"
                min={editing ? Math.max(1, editing.occupied_quota || 1) : 1}
                max="500"
                className={`form-control ${errors.capacity ? 'is-invalid' : ''}`}
                value={form.capacity}
                onChange={(e) => setForm((p) => ({ ...p, capacity: e.target.value }))}
                required
              />
              <FormError errors={errors} name="capacity" />
            </div>
          </div>

          <div className="mb-3">
            <label htmlFor="cls-desc" className="form-label small fw-semibold">
              Deskripsi <span className="text-cosmic-muted fw-normal">(opsional)</span>
            </label>
            <textarea
              id="cls-desc"
              rows="2"
              className={`form-control ${errors.description ? 'is-invalid' : ''}`}
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
            />
            <FormError errors={errors} name="description" />
          </div>

          <div className="mb-3">
            <label htmlFor="cls-image" className="form-label small fw-semibold">
              Gambar Kelas <span className="text-cosmic-muted fw-normal">(JPG/PNG/WEBP, maks 2 MB)</span>
            </label>
            <input
              id="cls-image"
              type="file"
              accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
              className={`form-control ${errors.image_file || fileError ? 'is-invalid' : ''}`}
              onChange={handleImageChange}
            />
            {fileError && <div className="invalid-feedback d-block">{fileError}</div>}
            <FormError errors={errors} name="image_file" />

            {(previewUrl || (editing?.image_url && !form.remove_image)) && (
              <div className="mt-2 d-flex align-items-center gap-3">
                <img
                  src={previewUrl || editing.image_url}
                  alt="Pratinjau kelas"
                  className="rounded-3 object-fit-cover border border-secondary-subtle"
                  style={{ width: 96, height: 64 }}
                />
                {editing?.image_url && !previewUrl && (
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-danger rounded-3"
                    onClick={() => setForm((p) => ({ ...p, remove_image: true }))}
                  >
                    Hapus Gambar Saat Ini
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="form-check form-switch mb-4">
            <input
              id="cls-active"
              type="checkbox"
              className="form-check-input"
              checked={form.is_active}
              onChange={(e) => setForm((p) => ({ ...p, is_active: e.target.checked }))}
            />
            <label htmlFor="cls-active" className="form-check-label small fw-semibold">
              Kelas aktif (dapat dipesan member)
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
              {submitting ? 'Menyimpan...' : editing ? 'Simpan Perubahan' : 'Tambah Kelas'}
            </button>
          </div>
        </form>
      </FormModal>

      {/* Modal Daftar Peserta */}
      <FormModal
        show={Boolean(participantsClass)}
        title={`Peserta: ${participantsClass?.name || ''}`}
        size="lg"
        onClose={() => setParticipantsClass(null)}
      >
        <Alert
          type="danger"
          message={bookingError}
          onClose={() => setBookingError('')}
          className="mb-3"
        />

        {loadingBookings ? (
          <Loading text="Memuat daftar peserta..." />
        ) : bookings.length === 0 ? (
          <EmptyState
            icon="bi-people"
            title="Belum ada peserta terdaftar"
            description="Peserta yang memesan kelas ini akan tampil di sini."
          />
        ) : (
          <div className="table-responsive">
            <table className="table cosmic-table">
              <thead>
                <tr>
                  <th>Member</th>
                  <th>Status</th>
                  <th className="text-end">Kehadiran</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((booking) => (
                  <tr key={booking.id}>
                    <td>
                      <div className="fw-semibold">{booking.user?.name || '-'}</div>
                      <div className="small text-cosmic-muted">{booking.user?.email}</div>
                    </td>
                    <td>
                      <StatusBadge status={booking.status} />
                    </td>
                    <td className="text-end">
                      {booking.status === 'booked' ? (
                        <button
                          type="button"
                          className="btn btn-sm btn-success rounded-3"
                          disabled={attendingId === booking.id}
                          onClick={() => handleMarkAttended(booking)}
                        >
                          {attendingId === booking.id ? 'Menyimpan...' : 'Tandai Hadir'}
                        </button>
                      ) : (
                        <span className="small text-cosmic-muted">-</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </FormModal>

      <ConfirmModal
        show={Boolean(deleteTarget)}
        title="Hapus Kelas Gym"
        message={`Hapus kelas "${deleteTarget?.name}"? Kelas yang sudah memiliki peserta tidak dapat dihapus, hanya dinonaktifkan.`}
        confirmText="Ya, Hapus"
        confirmVariant="danger"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
