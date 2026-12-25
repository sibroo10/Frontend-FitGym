import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { getApiErrorMessage } from '../../api/client';
import { getMyPayments } from '../../api/member';
import Alert from '../../components/Alert';
import DataTable from '../../components/DataTable';
import SearchFilter from '../../components/SearchFilter';
import StatusBadge from '../../components/StatusBadge';
import { formatDateTime, formatRupiah } from '../../utils/format';

export default function MemberPaymentsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const q = searchParams.get('q') || '';
  const status = searchParams.get('status') || '';
  const sort = searchParams.get('sort') || 'created_at';
  const dir = searchParams.get('dir') || 'desc';
  const page = Number(searchParams.get('page') || 1);

  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState(null);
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

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getMyPayments({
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
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [q, status, sort, dir, page]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const columns = [
    {
      key: 'id',
      label: 'Transaksi',
      render: (row) => (
        <div>
          <div className="fw-semibold">#{row.id} · {row.plan?.name || 'Paket'}</div>
          <div className="small text-cosmic-muted">{formatDateTime(row.created_at)}</div>
        </div>
      ),
    },
    {
      key: 'total',
      label: 'Total',
      sortable: true,
      render: (row) => (
        <div>
          <div className="fw-semibold text-cosmic-gold">{formatRupiah(row.total)}</div>
          {row.discount > 0 && (
            <div className="small text-success">Hemat {formatRupiah(row.discount)}</div>
          )}
        </div>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (row) => (
        <div>
          <StatusBadge status={row.status} />
          {row.status === 'rejected' && row.reject_reason && (
            <div className="small text-danger mt-1">{row.reject_reason}</div>
          )}
        </div>
      ),
    },
    {
      key: 'actions',
      label: 'Aksi',
      headerClassName: 'text-end',
      className: 'text-end',
      render: (row) => (
        <Link to={`/member/payments/${row.id}`} className="btn btn-sm btn-cosmic-ghost">
          <i className="bi bi-eye me-1" />
          Detail
        </Link>
      ),
    },
  ];

  return (
    <div>
      <div className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-2 mb-4">
        <div>
          <h1 className="h3 fw-bold mb-1">Riwayat Pembayaran</h1>
          <p className="text-cosmic-muted small mb-0">
            Pantau status verifikasi transaksi dan alasan penolakan bila ada.
          </p>
        </div>
        <Link to="/member/plans" className="btn btn-cosmic-primary px-3">
          <i className="bi bi-bag-plus me-2" />
          Beli Paket Baru
        </Link>
      </div>

      <Alert type="danger" message={error} onClose={() => setError('')} className="mb-3" />

      <div className="cosmic-card p-3 p-md-4">
        <SearchFilter
          searchValue={q}
          placeholder="Cari nama paket atau kode voucher..."
          onSearchChange={(value) => updateParams({ q: value, page: 1 })}
        >
          <select
            className="form-select"
            style={{ width: 'auto', minWidth: 160 }}
            value={status}
            onChange={(e) => updateParams({ status: e.target.value, page: 1 })}
            aria-label="Filter status pembayaran"
          >
            <option value="">Semua Status</option>
            <option value="pending">Pending</option>
            <option value="approved">Disetujui</option>
            <option value="rejected">Ditolak</option>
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
          emptyTitle="Belum ada transaksi"
          emptyDescription="Pilih paket membership untuk mulai melakukan pembayaran."
        />
      </div>
    </div>
  );
}
