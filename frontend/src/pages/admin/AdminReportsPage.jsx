import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { getAdminPlans, getAdminReports } from '../../api/admin';
import { getApiErrorMessage } from '../../api/client';
import Alert from '../../components/Alert';
import DataTable from '../../components/DataTable';
import SearchFilter from '../../components/SearchFilter';
import { formatDateTime, formatRupiah } from '../../utils/format';

export default function AdminReportsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const startDate = searchParams.get('start_date') || '';
  const endDate = searchParams.get('end_date') || '';
  const planId = searchParams.get('plan_id') || '';
  const q = searchParams.get('q') || '';
  const sort = searchParams.get('sort') || 'created_at';
  const dir = searchParams.get('dir') || 'desc';
  const page = Number(searchParams.get('page') || 1);

  const [report, setReport] = useState(null);
  const [meta, setMeta] = useState(null);
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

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

  useEffect(() => {
    getAdminPlans({ per_page: 100 })
      .then((res) => setPlans(res.data || []))
      .catch(() => {});
  }, []);

  const fetchReport = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getAdminReports({
        start_date: startDate || undefined,
        end_date: endDate || undefined,
        plan_id: planId || undefined,
        q: q || undefined,
        sort,
        dir,
        page,
        per_page: 15,
      });
      setReport(res.data || null);
      setMeta(res.meta || null);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [startDate, endDate, planId, q, sort, dir, page]);

  useEffect(() => {
    fetchReport();
  }, [fetchReport]);

  const metrics = report?.metrics || {};
  const breakdown = report?.plan_breakdown || [];
  const payments = report?.payments || [];

  const columns = [
    {
      key: 'id',
      label: 'Transaksi',
      render: (row) => (
        <div>
          <Link
            to={`/admin/payments/${row.id}`}
            className="fw-semibold text-cosmic-gold text-decoration-none"
          >
            #{row.id}
          </Link>
          <div className="small text-cosmic-muted">{formatDateTime(row.created_at)}</div>
        </div>
      ),
    },
    {
      key: 'user',
      label: 'Member',
      render: (row) => row.user?.name || '-',
    },
    {
      key: 'plan',
      label: 'Paket',
      render: (row) => row.plan?.name || '-',
    },
    {
      key: 'amount',
      label: 'Harga Awal',
      sortable: true,
      render: (row) => formatRupiah(row.amount),
    },
    {
      key: 'discount',
      label: 'Diskon',
      sortable: true,
      render: (row) => <span className="text-success">- {formatRupiah(row.discount)}</span>,
    },
    {
      key: 'total',
      label: 'Total Bersih',
      sortable: true,
      render: (row) => <span className="fw-bold text-cosmic-gold">{formatRupiah(row.total)}</span>,
    },
  ];

  return (
    <div>
      <div className="mb-4">
        <h1 className="h3 fw-bold mb-1">Laporan Keuangan</h1>
        <p className="text-cosmic-muted small mb-0">
          Rekap seluruh transaksi yang telah disetujui berdasarkan rentang tanggal dan paket.
        </p>
      </div>

      <Alert type="danger" message={error} onClose={() => setError('')} className="mb-3" />

      {/* Filter Bar */}
      <div className="cosmic-card p-3 p-md-4 mb-4">
        <div className="row g-3 align-items-end">
          <div className="col-6 col-md-3">
            <label htmlFor="rep-start" className="form-label small text-cosmic-muted mb-1">
              Dari Tanggal
            </label>
            <input
              id="rep-start"
              type="date"
              className="form-control"
              value={startDate}
              onChange={(e) => updateParams({ start_date: e.target.value, page: 1 })}
            />
          </div>
          <div className="col-6 col-md-3">
            <label htmlFor="rep-end" className="form-label small text-cosmic-muted mb-1">
              Sampai Tanggal
            </label>
            <input
              id="rep-end"
              type="date"
              className="form-control"
              value={endDate}
              onChange={(e) => updateParams({ end_date: e.target.value, page: 1 })}
            />
          </div>
          <div className="col-12 col-md-4">
            <label htmlFor="rep-plan" className="form-label small text-cosmic-muted mb-1">
              Filter Paket
            </label>
            <select
              id="rep-plan"
              className="form-select"
              value={planId}
              onChange={(e) => updateParams({ plan_id: e.target.value, page: 1 })}
            >
              <option value="">Semua Paket</option>
              {plans.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
          <div className="col-12 col-md-2">
            <button
              type="button"
              className="btn btn-cosmic-ghost w-100"
              onClick={() => setSearchParams({}, { replace: true })}
            >
              Reset
            </button>
          </div>
        </div>
      </div>

      {/* Ringkasan Metrik */}
      <div className="row g-3 mb-4">
        <div className="col-6 col-lg-3">
          <div className="cosmic-card p-3 p-md-4 h-100">
            <div className="small text-cosmic-muted mb-1">Total Transaksi</div>
            <div className="h4 fw-bold mb-0">{metrics.total_transactions || 0}</div>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="cosmic-card p-3 p-md-4 h-100">
            <div className="small text-cosmic-muted mb-1">Pendapatan Kotor</div>
            <div className="h5 fw-bold mb-0">{formatRupiah(metrics.gross_amount || 0)}</div>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="cosmic-card p-3 p-md-4 h-100">
            <div className="small text-cosmic-muted mb-1">Total Diskon</div>
            <div className="h5 fw-bold text-cosmic-pink mb-0">
              {formatRupiah(metrics.total_discount || 0)}
            </div>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="cosmic-card p-3 p-md-4 h-100">
            <div className="small text-cosmic-muted mb-1">Pendapatan Bersih</div>
            <div className="h5 fw-bold text-cosmic-gold mb-0">
              {formatRupiah(metrics.total_revenue || 0)}
            </div>
          </div>
        </div>
      </div>

      {/* Breakdown per Paket */}
      {breakdown.length > 0 && (
        <div className="cosmic-card p-3 p-md-4 mb-4">
          <h2 className="h6 fw-bold mb-3">Rincian Pendapatan per Paket</h2>
          <div className="table-responsive">
            <table className="table cosmic-table">
              <thead>
                <tr>
                  <th>Paket</th>
                  <th className="text-center">Jumlah Transaksi</th>
                  <th className="text-end">Total Pendapatan</th>
                </tr>
              </thead>
              <tbody>
                {breakdown.map((item) => (
                  <tr key={item.plan_id}>
                    <td className="fw-semibold">{item.plan_name}</td>
                    <td className="text-center">{item.count}</td>
                    <td className="text-end fw-semibold text-cosmic-gold">
                      {formatRupiah(item.total)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Daftar Transaksi */}
      <div className="cosmic-card p-3 p-md-4">
        <SearchFilter
          searchValue={q}
          placeholder="Cari nama/email member atau kode voucher..."
          onSearchChange={(value) => updateParams({ q: value, page: 1 })}
        />

        <DataTable
          columns={columns}
          data={payments}
          loading={loading}
          meta={meta}
          sort={sort}
          dir={dir}
          onSortChange={(nextSort, nextDir) => updateParams({ sort: nextSort, dir: nextDir, page: 1 })}
          onPageChange={(nextPage) => updateParams({ page: nextPage })}
          emptyTitle="Tidak ada transaksi pada periode ini"
          emptyDescription="Ubah filter tanggal atau paket untuk melihat transaksi lainnya."
        />
      </div>
    </div>
  );
}
