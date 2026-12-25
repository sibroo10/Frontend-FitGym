import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
} from 'chart.js';
import { useEffect, useState } from 'react';
import { Bar, Line } from 'react-chartjs-2';
import { Link } from 'react-router-dom';
import { getApiErrorMessage } from '../../api/client';
import { getDashboard } from '../../api/member';
import Alert from '../../components/Alert';
import EmptyState from '../../components/EmptyState';
import Loading from '../../components/Loading';
import StatusBadge from '../../components/StatusBadge';
import { useCountUp } from '../../hooks/useCosmicEffects';
import { formatDateTime, formatRupiah } from '../../utils/format';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Filler
);

function StatNumber({ value, isCurrency = false }) {
  const animated = useCountUp(value, 700);
  return <>{isCurrency ? formatRupiah(animated) : animated}</>;
}

export default function AdminDashboardPage() {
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
    return <Loading text="Memuat dashboard admin..." />;
  }

  const stats = data?.stats || {};
  const revenuePoints = data?.revenue_chart || [];
  const visitsPoints = data?.visits_chart || [];
  const pendingPayments = data?.pending_payments || [];
  const todayAttendances = data?.today_attendances || [];

  const revenueChartData = {
    labels: revenuePoints.map((item) => item.label),
    datasets: [
      {
        label: 'Pendapatan (Rp)',
        data: revenuePoints.map((item) => Number(item.total || 0)),
        backgroundColor: 'rgba(255, 209, 102, 0.75)',
        borderColor: '#ffd166',
        borderWidth: 1.5,
        borderRadius: 8,
      },
    ],
  };

  const visitsChartData = {
    labels: visitsPoints.map((item) => item.label),
    datasets: [
      {
        label: 'Kunjungan',
        data: visitsPoints.map((item) => Number(item.total || 0)),
        borderColor: '#ff5c8a',
        backgroundColor: 'rgba(255, 92, 138, 0.18)',
        pointBackgroundColor: '#ffd166',
        pointBorderColor: '#ff5c8a',
        tension: 0.35,
        fill: true,
      },
    ],
  };

  const commonOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: '#9e9bc2' },
      },
      y: {
        beginAtZero: true,
        grid: { color: 'rgba(158, 155, 194, 0.16)' },
        ticks: { color: '#9e9bc2', precision: 0 },
      },
    },
  };

  const revenueOptions = {
    ...commonOptions,
    plugins: {
      ...commonOptions.plugins,
      tooltip: {
        callbacks: {
          label: (ctx) => formatRupiah(ctx.parsed.y),
        },
      },
    },
    scales: {
      ...commonOptions.scales,
      y: {
        ...commonOptions.scales.y,
        ticks: {
          color: '#9e9bc2',
          callback: (val) => `Rp ${Number(val).toLocaleString('id-ID')}`,
        },
      },
    },
  };

  return (
    <div>
      <div className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-2 mb-4">
        <div>
          <h1 className="h3 fw-bold mb-1">Dashboard Admin</h1>
          <p className="text-cosmic-muted small mb-0">
            Ringkasan operasional, tren pendapatan 6 bulan, dan kunjungan 7 hari terakhir.
          </p>
        </div>
        <Link to="/admin/attendances" className="btn btn-cosmic-gold px-3">
          <i className="bi bi-person-check-fill me-2" />
          Check-in Member
        </Link>
      </div>

      <Alert type="danger" message={error} onClose={() => setError('')} className="mb-3" />

      {/* 4 Kartu Ringkasan */}
      <div className="row g-3 mb-4">
        <div className="col-6 col-xl-3">
          <div className="cosmic-card cosmic-card-interactive p-3 p-md-4 h-100">
            <div className="d-flex align-items-center justify-content-between mb-2">
              <span className="small text-cosmic-muted fw-semibold">Member Aktif</span>
              <span
                className="stat-icon"
                style={{ background: 'rgba(52, 211, 153, 0.16)', color: '#10b981' }}
              >
                <i className="bi bi-people-fill" />
              </span>
            </div>
            <div className="h3 fw-bold mb-0">
              <StatNumber value={stats.active_members || 0} />
            </div>
            <div className="small text-cosmic-muted">dari {stats.members || 0} member</div>
          </div>
        </div>

        <div className="col-6 col-xl-3">
          <div className="cosmic-card cosmic-card-interactive p-3 p-md-4 h-100">
            <div className="d-flex align-items-center justify-content-between mb-2">
              <span className="small text-cosmic-muted fw-semibold">Kunjungan Hari Ini</span>
              <span
                className="stat-icon"
                style={{ background: 'rgba(92, 225, 230, 0.16)', color: 'var(--fg-cyan)' }}
              >
                <i className="bi bi-person-walking" />
              </span>
            </div>
            <div className="h3 fw-bold mb-0">
              <StatNumber value={stats.visits_today || 0} />
            </div>
          </div>
        </div>

        <div className="col-6 col-xl-3">
          <div className="cosmic-card cosmic-card-interactive p-3 p-md-4 h-100">
            <div className="d-flex align-items-center justify-content-between mb-2">
              <span className="small text-cosmic-muted fw-semibold">Pending Validasi</span>
              <span
                className="stat-icon"
                style={{ background: 'rgba(255, 92, 138, 0.16)', color: 'var(--fg-pink)' }}
              >
                <i className="bi bi-hourglass-split" />
              </span>
            </div>
            <div className="h3 fw-bold mb-0">
              <StatNumber value={stats.pending_payments_count || 0} />
            </div>
          </div>
        </div>

        <div className="col-6 col-xl-3">
          <div className="cosmic-card cosmic-card-interactive p-3 p-md-4 h-100">
            <div className="d-flex align-items-center justify-content-between mb-2">
              <span className="small text-cosmic-muted fw-semibold">Pendapatan Bulan Ini</span>
              <span
                className="stat-icon"
                style={{ background: 'rgba(255, 209, 102, 0.18)', color: 'var(--fg-gold)' }}
              >
                <i className="bi bi-cash-coin" />
              </span>
            </div>
            <div className="h5 fw-bold text-cosmic-gold mb-0">
              <StatNumber value={stats.transactions_month || 0} isCurrency />
            </div>
          </div>
        </div>
      </div>

      {/* 2 Grafik */}
      <div className="row g-4 mb-4">
        <div className="col-12 col-lg-7">
          <div className="cosmic-card p-4 h-100">
            <h2 className="h6 fw-bold mb-3">Grafik Pendapatan 6 Bulan Terakhir</h2>
            <div style={{ height: 270 }}>
              <Bar data={revenueChartData} options={revenueOptions} />
            </div>
          </div>
        </div>

        <div className="col-12 col-lg-5">
          <div className="cosmic-card p-4 h-100">
            <h2 className="h6 fw-bold mb-3">Grafik Kunjungan 7 Hari Terakhir</h2>
            <div style={{ height: 270 }}>
              <Line data={visitsChartData} options={commonOptions} />
            </div>
          </div>
        </div>
      </div>

      {/* Daftar Ringkas */}
      <div className="row g-4">
        <div className="col-12 col-lg-6">
          <div className="cosmic-card p-4 h-100">
            <div className="d-flex align-items-center justify-content-between mb-3">
              <h2 className="h6 fw-bold mb-0">Pembayaran Menunggu Validasi</h2>
              <Link
                to="/admin/payments?status=pending"
                className="small text-cosmic-gold text-decoration-none"
              >
                Lihat Semua &rarr;
              </Link>
            </div>
            {pendingPayments.length === 0 ? (
              <EmptyState
                icon="bi-check2-circle"
                title="Tidak ada pembayaran pending"
                description="Semua transaksi sudah diverifikasi."
              />
            ) : (
              <ul className="list-group list-group-flush bg-transparent">
                {pendingPayments.map((pay) => (
                  <li
                    key={pay.id}
                    className="list-group-item bg-transparent px-0 py-2 border-secondary-subtle d-flex align-items-center justify-content-between gap-2"
                    style={{ color: 'var(--fg-text)' }}
                  >
                    <div>
                      <div className="fw-semibold small">{pay.user?.name || 'Member'}</div>
                      <div className="small text-cosmic-muted">
                        {pay.plan?.name || '-'} · {formatRupiah(pay.total)}
                      </div>
                    </div>
                    <Link
                      to={`/admin/payments/${pay.id}`}
                      className="btn btn-sm btn-cosmic-ghost"
                    >
                      Periksa
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="col-12 col-lg-6">
          <div className="cosmic-card p-4 h-100">
            <div className="d-flex align-items-center justify-content-between mb-3">
              <h2 className="h6 fw-bold mb-0">Presensi Hari Ini</h2>
              <Link
                to="/admin/attendances"
                className="small text-cosmic-gold text-decoration-none"
              >
                Kelola &rarr;
              </Link>
            </div>
            {todayAttendances.length === 0 ? (
              <EmptyState
                icon="bi-person-check"
                title="Belum ada presensi hari ini"
                description="Catat check-in member yang datang hari ini."
              />
            ) : (
              <ul className="list-group list-group-flush bg-transparent">
                {todayAttendances.map((att) => (
                  <li
                    key={att.id}
                    className="list-group-item bg-transparent px-0 py-2 border-secondary-subtle d-flex align-items-center justify-content-between gap-2"
                    style={{ color: 'var(--fg-text)' }}
                  >
                    <div>
                      <div className="fw-semibold small">{att.user?.name || 'Member'}</div>
                      <div className="small text-cosmic-muted">
                        {formatDateTime(att.checkin_at)}
                      </div>
                    </div>
                    <StatusBadge status="active" />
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
