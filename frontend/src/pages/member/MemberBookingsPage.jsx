import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { getApiErrorMessage } from '../../api/client';
import { cancelMyBooking, getMyBookings } from '../../api/member';
import Alert from '../../components/Alert';
import ConfirmModal from '../../components/ConfirmModal';
import DataTable from '../../components/DataTable';
import SearchFilter from '../../components/SearchFilter';
import StatusBadge from '../../components/StatusBadge';
import { formatDateTime } from '../../utils/format';

export default function MemberBookingsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const q = searchParams.get('q') || '';
  const status = searchParams.get('status') || '';
  const sort = searchParams.get('sort') || 'starts_at';
  const dir = searchParams.get('dir') || 'desc';
  const page = Number(searchParams.get('page') || 1);

  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);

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

  const fetchBookings = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getMyBookings({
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
    fetchBookings();
  }, [fetchBookings]);

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      const res = await cancelMyBooking(cancelTarget.id);
      setCancelTarget(null);
      setFeedback({
        type: 'success',
        message: res.message || 'Booking kelas berhasil dibatalkan.',
      });
      fetchBookings();
    } catch (err) {
      setCancelTarget(null);
      setFeedback({ type: 'danger', message: getApiErrorMessage(err) });
    } finally {
      setCancelling(false);
    }
  };

  const columns = [
    {
      key: 'gym_class',
      label: 'Kelas Gym',
      render: (row) => (
        <div>
          <div className="fw-semibold">{row.gym_class?.name || '-'}</div>
          <div className="small text-cosmic-muted">{row.gym_class?.trainer_name || '-'}</div>
        </div>
      ),
    },
    {
      key: 'starts_at',
      label: 'Jadwal Kelas',
      sortable: true,
      render: (row) => (
        <div>
          <div className="small fw-semibold">{formatDateTime(row.gym_class?.starts_at)}</div>
          <div className="small text-cosmic-muted">
            {row.gym_class?.duration_minutes || 0} menit
          </div>
        </div>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'actions',
      label: 'Aksi',
      headerClassName: 'text-end',
      className: 'text-end',
      render: (row) =>
        row.status === 'booked' ? (
          <button
            type="button"
            className="btn btn-sm btn-outline-danger rounded-3"
            onClick={() => setCancelTarget(row)}
          >
            <i className="bi bi-x-circle me-1" />
            Batalkan
          </button>
        ) : (
          <span className="small text-cosmic-muted">-</span>
        ),
    },
  ];

  return (
    <div>
      <div className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-2 mb-4">
        <div>
          <h1 className="h3 fw-bold mb-1">Booking Saya</h1>
          <p className="text-cosmic-muted small mb-0">
            Riwayat booking kelas Anda. Pembatalan dapat dilakukan maksimal 2 jam sebelum kelas
            dimulai.
          </p>
        </div>
        <Link to="/member/classes" className="btn btn-cosmic-gold px-3">
          <i className="bi bi-calendar-plus me-2" />
          Pesan Kelas Baru
        </Link>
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
            style={{ width: 'auto', minWidth: 160 }}
            value={status}
            onChange={(e) => updateParams({ status: e.target.value, page: 1 })}
            aria-label="Filter status booking"
          >
            <option value="">Semua Status</option>
            <option value="booked">Terdaftar</option>
            <option value="attended">Hadir</option>
            <option value="cancelled">Dibatalkan</option>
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
          emptyTitle="Belum ada booking kelas"
          emptyDescription="Pilih kelas yang tersedia untuk mulai memesan."
        />
      </div>

      <ConfirmModal
        show={Boolean(cancelTarget)}
        title="Batalkan Booking Kelas"
        message={`Batalkan booking kelas "${cancelTarget?.gym_class?.name}" pada ${formatDateTime(cancelTarget?.gym_class?.starts_at)}? Pembatalan hanya berlaku minimal 2 jam sebelum kelas dimulai dan sesi yang sama tidak bisa dipesan ulang.`}
        confirmText="Ya, Batalkan"
        confirmVariant="danger"
        loading={cancelling}
        onConfirm={handleConfirmCancel}
        onCancel={() => setCancelTarget(null)}
      />
    </div>
  );
}
