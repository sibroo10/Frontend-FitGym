import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  createAdminAttendance,
  deleteAdminAttendance,
  getActiveMembers,
  getAdminAttendances,
} from '../../api/admin';
import { getApiErrorMessage, getValidationErrors } from '../../api/client';
import Alert from '../../components/Alert';
import ConfirmModal from '../../components/ConfirmModal';
import DataTable from '../../components/DataTable';
import FormError from '../../components/FormError';
import SearchFilter from '../../components/SearchFilter';
import { formatDate, formatDateTime } from '../../utils/format';

export default function AdminAttendancesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const q = searchParams.get('q') || '';
  const date = searchParams.get('date') || '';
  const sort = searchParams.get('sort') || 'checkin_at';
  const dir = searchParams.get('dir') || 'desc';
  const page = Number(searchParams.get('page') || 1);

  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  const [activeMembers, setActiveMembers] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [checkingIn, setCheckingIn] = useState(false);
  const [checkinErrors, setCheckinErrors] = useState({});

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

  const fetchAttendances = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getAdminAttendances({
        q: q || undefined,
        date: date || undefined,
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
  }, [q, date, sort, dir, page]);

  const fetchActiveMembers = useCallback(async () => {
    try {
      const res = await getActiveMembers({ per_page: 100 });
      setActiveMembers(res.data || []);
    } catch {
      // Abaikan jika gagal memuat dropdown member aktif
    }
  }, []);

  useEffect(() => {
    fetchAttendances();
  }, [fetchAttendances]);

  useEffect(() => {
    fetchActiveMembers();
  }, [fetchActiveMembers]);

  const handleCheckin = async (e) => {
    e.preventDefault();
    setCheckinErrors({});
    if (!selectedUserId) {
      setCheckinErrors({ user_id: ['Pilih member aktif terlebih dahulu.'] });
      return;
    }

    setCheckingIn(true);
    try {
      const res = await createAdminAttendance(selectedUserId);
      setSelectedUserId('');
      setFeedback({
        type: 'success',
        message: res.message || 'Check-in member berhasil dicatat.',
      });
      fetchAttendances();
    } catch (err) {
      setCheckinErrors(getValidationErrors(err));
      setFeedback({ type: 'danger', message: getApiErrorMessage(err) });
    } finally {
      setCheckingIn(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await deleteAdminAttendance(deleteTarget.id);
      setDeleteTarget(null);
      setFeedback({
        type: 'success',
        message: res.message || 'Catatan presensi berhasil dihapus.',
      });
      fetchAttendances();
    } catch (err) {
      setDeleteTarget(null);
      setFeedback({ type: 'danger', message: getApiErrorMessage(err) });
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    {
      key: 'user',
      label: 'Member',
      render: (row) => (
        <div>
          <div className="fw-semibold">{row.user?.name || '-'}</div>
          <div className="small text-cosmic-muted">{row.user?.email}</div>
        </div>
      ),
    },
    {
      key: 'checkin_at',
      label: 'Waktu Check-in',
      sortable: true,
      render: (row) => formatDateTime(row.checkin_at),
    },
    {
      key: 'membership',
      label: 'Masa Aktif Membership',
      render: (row) =>
        row.membership ? (
          <span className="small text-cosmic-muted">
            {formatDate(row.membership.start_date)} — {formatDate(row.membership.end_date)}
          </span>
        ) : (
          '-'
        ),
    },
    {
      key: 'recorder',
      label: 'Dicatat Oleh',
      render: (row) => row.recorder?.name || 'Admin',
    },
    {
      key: 'actions',
      label: 'Aksi',
      headerClassName: 'text-end',
      className: 'text-end',
      render: (row) => (
        <button
          type="button"
          className="btn btn-sm btn-outline-danger rounded-3"
          onClick={() => setDeleteTarget(row)}
          title="Hapus catatan presensi"
        >
          <i className="bi bi-trash3" />
        </button>
      ),
    },
  ];

  return (
    <div>
      <div className="mb-4">
        <h1 className="h3 fw-bold mb-1">Presensi Member</h1>
        <p className="text-cosmic-muted small mb-0">
          Catat check-in member aktif (maksimal 1x per hari) dan kelola riwayat kunjungan.
        </p>
      </div>

      <Alert
        type={feedback.type}
        message={feedback.message}
        onClose={() => setFeedback({ type: '', message: '' })}
        className="mb-3"
      />

      {/* Form Check-in Cepat */}
      <div className="cosmic-card p-3 p-md-4 mb-4">
        <h2 className="h6 fw-bold mb-3">Check-in Member Aktif</h2>
        <form onSubmit={handleCheckin} className="row g-2 align-items-start" noValidate>
          <div className="col-12 col-md-8">
            <select
              className={`form-select ${checkinErrors.user_id ? 'is-invalid' : ''}`}
              value={selectedUserId}
              onChange={(e) => {
                setSelectedUserId(e.target.value);
                if (checkinErrors.user_id) setCheckinErrors({});
              }}
              aria-label="Pilih member aktif"
            >
              <option value="">-- Pilih Member dengan Membership Aktif --</option>
              {activeMembers.map((member) => (
                <option key={member.id} value={member.id}>
                  {member.name} ({member.email})
                  {member.active_membership?.end_date
                    ? ` — aktif s.d. ${formatDate(member.active_membership.end_date)}`
                    : ''}
                </option>
              ))}
            </select>
            <FormError errors={checkinErrors} name="user_id" />
          </div>
          <div className="col-12 col-md-4">
            <button
              type="submit"
              className="btn btn-cosmic-gold w-100"
              disabled={checkingIn}
            >
              <i className="bi bi-person-check-fill me-2" />
              {checkingIn ? 'Mencatat...' : 'Catat Check-in'}
            </button>
          </div>
        </form>
      </div>

      {/* Tabel Riwayat */}
      <div className="cosmic-card p-3 p-md-4">
        <SearchFilter
          searchValue={q}
          placeholder="Cari nama atau email member..."
          onSearchChange={(value) => updateParams({ q: value, page: 1 })}
        >
          <input
            type="date"
            className="form-control"
            style={{ width: 'auto' }}
            value={date}
            onChange={(e) => updateParams({ date: e.target.value, page: 1 })}
            aria-label="Filter tanggal presensi"
          />
          {date && (
            <button
              type="button"
              className="btn btn-cosmic-ghost"
              onClick={() => updateParams({ date: '', page: 1 })}
            >
              Reset
            </button>
          )}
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
          emptyTitle="Belum ada catatan presensi"
          emptyDescription="Pilih member aktif di atas untuk mencatat kunjungan pertama."
        />
      </div>

      <ConfirmModal
        show={Boolean(deleteTarget)}
        title="Hapus Catatan Presensi"
        message={`Hapus catatan check-in milik "${deleteTarget?.user?.name}" pada ${formatDateTime(deleteTarget?.checkin_at)}?`}
        confirmText="Ya, Hapus"
        confirmVariant="danger"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
