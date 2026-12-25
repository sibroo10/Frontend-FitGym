import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getApiErrorMessage } from '../../api/client';
import { getDashboard } from '../../api/member';
import Alert from '../../components/Alert';
import EmptyState from '../../components/EmptyState';
import Loading from '../../components/Loading';
import StatusBadge from '../../components/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { useCountUp } from '../../hooks/useCosmicEffects';
import { formatDate, formatDateTime, formatRupiah } from '../../utils/format';

function StatNumber({ value }) {
  const count = useCountUp(value, 650);
  return <>{count}</>;
}

export default function MemberDashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await getDashboard();
        if (active) setData(res.data || null);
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
  }, []);

  if (loading) {
    return <Loading text="Memuat dashboard member..." />;
  }

  const stats = data?.stats || {};
  const membership = data?.active_membership;
  const recentAttendances = data?.recent_attendances || [];
  const pendingPayment = data?.pending_payment;
  const upcomingBookings = data?.upcoming_bookings || [];

  return (
    <div>
      <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-2 mb-4">
        <div>
          <h1 className="h3 fw-bold mb-1">
            Halo, <span className="text-cosmic-gold">{user?.name || 'Member'}</span>
          </h1>
          <p className="text-cosmic-muted small mb-0">
            Ringkasan membership aktif, kunjungan, pembayaran, dan booking kelas mendatang.
          </p>
        </div>
        <div className="d-flex flex-wrap gap-2">
          <Link to="/member/plans" className="btn btn-cosmic-primary px-3">
            <i className="bi bi-bag-plus me-2" />
            Beli Paket
          </Link>
          <Link to="/member/classes" className="btn btn-cosmic-gold px-3">
            <i className="bi bi-calendar-plus me-2" />
            Booking Kelas
          </Link>
        </div>
      </div>

      <Alert type="danger" message={error} onClose={() => setError('')} className="mb-3" />

      {pendingPayment && (
        <div className="cosmic-card p-3 mb-4 border-warning border-opacity-50 d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-2">
          <div className="d-flex align-items-center gap-3">
            <span
              className="stat-icon"
              style={{ background: 'rgba(255, 209, 102, 0.18)', color: 'var(--fg-gold)' }}
            >
              <i className="bi bi-hourglass-split" />
            </span>
            <div>
              <div className="fw-semibold">Ada pembayaran menunggu verifikasi admin</div>
              <div className="small text-cosmic-muted">
                {pendingPayment.plan?.name || 'Paket'} · {formatRupiah(pendingPayment.total)}
              </div>
            </div>
          </div>
          <Link
            to={`/member/payments/${pendingPayment.id}`}
            className="btn btn-sm btn-cosmic-gold text-nowrap"
          >
            Lihat Detail
          </Link>
        </div>
      )}

      {/* Kartu Statistik */}
      <div className="row g-3 mb-4">
        <div className="col-12 col-md-4">
          <div className="cosmic-card cosmic-card-interactive p-4 h-100">
            <div className="d-flex align-items-center justify-content-between mb-2">
              <span className="small text-cosmic-muted fw-semibold">Status Membership</span>
              <span
                className="stat-icon"
                style={{ background: 'rgba(52, 211, 153, 0.16)', color: '#10b981' }}
              >
                <i className="bi bi-patch-check-fill" />
              </span>
            </div>
            {membership ? (
              <>
                <div className="h5 fw-bold mb-1">{membership.plan?.name || 'Membership Aktif'}</div>
                <div className="small text-cosmic-muted">
                  Berlaku s.d. <strong>{formatDate(membership.end_date)}</strong>
                </div>
              </>
            ) : (
              <>
                <div className="h5 fw-bold text-cosmic-pink mb-1">Belum Aktif</div>
                <Link to="/member/plans" className="small text-cosmic-gold text-decoration-none">
                  Pilih paket membership &rarr;
                </Link>
              </>
            )}
          </div>
        </div>

        <div className="col-6 col-md-4">
          <div className="cosmic-card cosmic-card-interactive p-4 h-100">
            <div className="d-flex align-items-center justify-content-between mb-2">
              <span className="small text-cosmic-muted fw-semibold">Total Kunjungan</span>
              <span
                className="stat-icon"
                style={{ background: 'rgba(255, 209, 102, 0.16)', color: 'var(--fg-gold)' }}
              >
                <i className="bi bi-person-walking" />
              </span>
            </div>
            <div className="display-6 fw-bold mb-0">
              <StatNumber value={stats.visits || 0} />
            </div>
          </div>
        </div>

        <div className="col-6 col-md-4">
          <div className="cosmic-card cosmic-card-interactive p-4 h-100">
            <div className="d-flex align-items-center justify-content-between mb-2">
              <span className="small text-cosmic-muted fw-semibold">Booking Mendatang</span>
              <span
                className="stat-icon"
                style={{ background: 'rgba(92, 225, 230, 0.16)', color: 'var(--fg-cyan)' }}
              >
                <i className="bi bi-calendar2-check-fill" />
              </span>
            </div>
            <div className="display-6 fw-bold mb-0">
              <StatNumber value={stats.upcoming_bookings_count || 0} />
            </div>
          </div>
        </div>
      </div>

      {/* Daftar Ringkas */}
      <div className="row g-4">
        <div className="col-12 col-lg-6">
          <div className="cosmic-card p-4 h-100">
            <div className="d-flex align-items-center justify-content-between mb-3">
              <h2 className="h6 fw-bold mb-0">Kunjungan Terakhir</h2>
              <Link to="/member/attendances" className="small text-cosmic-gold text-decoration-none">
                Semua &rarr;
              </Link>
            </div>

            {recentAttendances.length === 0 ? (
              <EmptyState
                icon="bi-clock-history"
                title="Belum ada kunjungan"
                description="Riwayat check-in Anda akan muncul di sini setelah dicatat admin."
              />
            ) : (
              <ul className="list-group list-group-flush bg-transparent">
                {recentAttendances.map((item) => (
                  <li
                    key={item.id}
                    className="list-group-item bg-transparent px-0 py-2 border-secondary-subtle d-flex align-items-center justify-content-between gap-2"
                    style={{ color: 'var(--fg-text)' }}
                  >
                    <div>
                      <div className="fw-semibold small">{formatDateTime(item.checkin_at)}</div>
                      <div className="small text-cosmic-muted">
                        Dicatat oleh: {item.recorder?.name || 'Admin'}
                      </div>
                    </div>
                    <span className="badge badge-soft-success rounded-pill px-2 py-1">Check-in</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="col-12 col-lg-6">
          <div className="cosmic-card p-4 h-100">
            <div className="d-flex align-items-center justify-content-between mb-3">
              <h2 className="h6 fw-bold mb-0">Booking Kelas Mendatang</h2>
              <Link to="/member/bookings" className="small text-cosmic-gold text-decoration-none">
                Semua &rarr;
              </Link>
            </div>

            {upcomingBookings.length === 0 ? (
              <EmptyState
                icon="bi-calendar2-week"
                title="Belum ada booking kelas"
                description="Lihat jadwal kelas yang tersedia dan pesan kursi Anda."
                action={
                  <Link to="/member/classes" className="btn btn-sm btn-cosmic-gold">
                    Jelajahi Kelas
                  </Link>
                }
              />
            ) : (
              <ul className="list-group list-group-flush bg-transparent">
                {upcomingBookings.map((booking) => (
                  <li
                    key={booking.id}
                    className="list-group-item bg-transparent px-0 py-2 border-secondary-subtle d-flex align-items-center justify-content-between gap-2"
                    style={{ color: 'var(--fg-text)' }}
                  >
                    <div>
                      <div className="fw-semibold small">
                        {booking.gym_class?.name || 'Kelas Gym'}
                      </div>
                      <div className="small text-cosmic-muted">
                        {formatDateTime(booking.gym_class?.starts_at)} ·{' '}
                        {booking.gym_class?.trainer_name || '-'}
                      </div>
                    </div>
                    <StatusBadge status={booking.status} />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
