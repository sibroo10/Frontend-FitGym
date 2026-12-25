import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { getApiErrorMessage } from '../../api/client';
import { bookGymClass, getMemberClasses } from '../../api/member';
import Alert from '../../components/Alert';
import ConfirmModal from '../../components/ConfirmModal';
import EmptyState from '../../components/EmptyState';
import Loading from '../../components/Loading';
import Pagination from '../../components/Pagination';
import SearchFilter from '../../components/SearchFilter';
import StatusBadge from '../../components/StatusBadge';
import { formatDateTime } from '../../utils/format';

export default function MemberClassesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const q = searchParams.get('q') || '';
  const date = searchParams.get('date') || '';
  const sort = searchParams.get('sort') || 'starts_at';
  const dir = searchParams.get('dir') || 'asc';
  const page = Number(searchParams.get('page') || 1);

  const [classes, setClasses] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  const [bookTarget, setBookTarget] = useState(null);
  const [booking, setBooking] = useState(false);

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
      const res = await getMemberClasses({
        q: q || undefined,
        date: date || undefined,
        upcoming: true,
        sort,
        dir,
        page,
        per_page: 9,
      });
      setClasses(res.data || []);
      setMeta(res.meta || null);
    } catch (err) {
      setFeedback({ type: 'danger', message: getApiErrorMessage(err) });
    } finally {
      setLoading(false);
    }
  }, [q, date, sort, dir, page]);

  useEffect(() => {
    fetchClasses();
  }, [fetchClasses]);

  const handleConfirmBook = async () => {
    if (!bookTarget) return;
    setBooking(true);
    try {
      const res = await bookGymClass(bookTarget.id);
      setBookTarget(null);
      setFeedback({
        type: 'success',
        message: res.message || `Berhasil booking kelas "${bookTarget.name}".`,
      });
      fetchClasses();
    } catch (err) {
      setBookTarget(null);
      setFeedback({ type: 'danger', message: getApiErrorMessage(err) });
    } finally {
      setBooking(false);
    }
  };

  return (
    <div>
      <div className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-2 mb-4">
        <div>
          <h1 className="h3 fw-bold mb-1">Kelas Gym</h1>
          <p className="text-cosmic-muted small mb-0">
            Pesan kelas favorit Anda sebelum kuota penuh. Memerlukan membership aktif.
          </p>
        </div>
        <Link to="/member/bookings" className="btn btn-cosmic-ghost">
          <i className="bi bi-bookmark-check me-2" />
          Lihat Booking Saya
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
          <input
            type="date"
            className="form-control"
            style={{ width: 'auto' }}
            value={date}
            onChange={(e) => updateParams({ date: e.target.value, page: 1 })}
            aria-label="Filter tanggal kelas"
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

        {loading ? (
          <Loading text="Memuat jadwal kelas..." />
        ) : classes.length === 0 ? (
          <EmptyState
            icon="bi-calendar2-week"
            title="Belum ada kelas tersedia"
            description="Coba ubah filter tanggal atau kata kunci pencarian Anda."
          />
        ) : (
          <>
            <div className="row g-4">
              {classes.map((cls) => {
                const isFull = Number(cls.remaining_quota) <= 0;
                const myStatus = cls.my_booking?.status;
                const occupiedPct = cls.capacity
                  ? Math.min(100, Math.round(((cls.occupied_quota || 0) / cls.capacity) * 100))
                  : 0;

                return (
                  <div className="col-12 col-md-6 col-lg-4" key={cls.id}>
                    <div className="cosmic-card cosmic-card-interactive h-100 d-flex flex-column overflow-hidden">
                      {cls.image_url ? (
                        <img
                          src={cls.image_url}
                          alt={cls.name}
                          className="w-100 object-fit-cover"
                          style={{ height: 170 }}
                        />
                      ) : (
                        <div
                          className="w-100 d-flex align-items-center justify-content-center"
                          style={{
                            height: 150,
                            background:
                              'linear-gradient(135deg, rgba(255,92,138,0.22), rgba(255,209,102,0.18))',
                          }}
                        >
                          <i className="bi bi-calendar2-heart fs-1 text-cosmic-gold" />
                        </div>
                      )}

                      <div className="p-4 flex-grow-1 d-flex flex-column">
                        <div className="d-flex align-items-center justify-content-between gap-2 mb-2">
                          <span className="small text-cosmic-gold fw-semibold">
                            <i className="bi bi-person-badge me-1" />
                            {cls.trainer_name}
                          </span>
                          {myStatus && <StatusBadge status={myStatus} />}
                        </div>

                        <h2 className="h5 fw-bold mb-1">{cls.name}</h2>
                        <div className="small text-cosmic-muted mb-2">
                          <i className="bi bi-clock me-1" />
                          {formatDateTime(cls.starts_at)} · {cls.duration_minutes} menit
                        </div>

                        {cls.description && (
                          <p className="small text-cosmic-muted mb-3 flex-grow-1">
                            {cls.description}
                          </p>
                        )}

                        <div className="mb-3 mt-auto">
                          <div className="d-flex justify-content-between small mb-1">
                            <span className="text-cosmic-muted">Sisa Kuota</span>
                            <span className={isFull ? 'text-danger fw-bold' : 'fw-semibold'}>
                              {cls.remaining_quota} / {cls.capacity}
                            </span>
                          </div>
                          <div className="progress" style={{ height: 6 }}>
                            <div
                              className={`progress-bar ${isFull ? 'bg-danger' : 'bg-warning'}`}
                              style={{ width: `${occupiedPct}%` }}
                            />
                          </div>
                        </div>

                        {myStatus === 'booked' || myStatus === 'attended' ? (
                          <Link to="/member/bookings" className="btn btn-cosmic-ghost w-100">
                            Sudah Dipesan — Lihat Booking
                          </Link>
                        ) : myStatus === 'cancelled' ? (
                          <button type="button" className="btn btn-cosmic-ghost w-100" disabled>
                            Booking Pernah Dibatalkan
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="btn btn-cosmic-primary w-100"
                            disabled={isFull}
                            onClick={() => setBookTarget(cls)}
                          >
                            {isFull ? 'Kuota Penuh' : 'Booking Kelas'}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            <Pagination meta={meta} onPageChange={(nextPage) => updateParams({ page: nextPage })} />
          </>
        )}
      </div>

      <ConfirmModal
        show={Boolean(bookTarget)}
        title="Konfirmasi Booking Kelas"
        message={`Pesan 1 kursi untuk kelas "${bookTarget?.name}" bersama ${bookTarget?.trainer_name} pada ${formatDateTime(bookTarget?.starts_at)}?`}
        confirmText="Ya, Booking"
        confirmVariant="primary"
        loading={booking}
        onConfirm={handleConfirmBook}
        onCancel={() => setBookTarget(null)}
      />
    </div>
  );
}
