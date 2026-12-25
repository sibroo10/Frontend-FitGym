import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { getAdminPayments } from '../../api/admin';
import { getApiErrorMessage } from '../../api/client';
import Alert from '../../components/Alert';
import DataTable from '../../components/DataTable';
import SearchFilter from '../../components/SearchFilter';
import StatusBadge from '../../components/StatusBadge';
import { formatDateTime, formatRupiah } from '../../utils/format';

export default function AdminPaymentsPage() {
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
      const res = await getAdminPayments({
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
          <div className="fw-semibold">
            #{row.id} · {row.user?.name || 'Member'}
          </div>
          <div className="small text-cosmic-muted">{row.user?.email}</div>
        </div>
      ),
    },
    {
      key: 'plan',
      label: 'Paket',
      render: (row) => (
        <div>
          <div>{row.plan?.name || '-'}</div>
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
          {row.voucher?.code && (
            <div className="small text-success">Voucher: {row.voucher.code}</div>
          )}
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
      render: (row) => (
        <Link to={`/admin/payments/${row.id}`} className="btn btn-sm btn-cosmic-primary">
          <i className="bi bi-search me-1" />
          Periksa
        </Link>
      ),
    },
  ];

  return (
    <div>
      <div className="mb-4">
        <h1 className="h3 fw-bold mb-1">Validasi Pembayaran</h1>
        <p className="text-cosmic-muted small mb-0">
          Periksa bukti pembayaran privat lalu setujui atau tolak dengan alasan.
        </p>
      </div>

      <Alert type="danger" message={error} onClose={() => setError('')} className="mb-3" />

      <div className="cosmic-card p-3 p-md-4">
        <SearchFilter
          searchValue={q}
          placeholder="Cari nama/email member atau paket..."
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
          emptyTitle="Tidak ada transaksi"
          emptyDescription="Belum ada data pembayaran yang sesuai filter."
        />
      </div>
    </div>
  );
}
