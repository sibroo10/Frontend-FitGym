import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getApiErrorMessage } from '../../api/client';
import { getMyAttendances } from '../../api/member';
import Alert from '../../components/Alert';
import DataTable from '../../components/DataTable';
import StatusBadge from '../../components/StatusBadge';
import { formatDate, formatDateTime } from '../../utils/format';

export default function MemberAttendancesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const startDate = searchParams.get('start_date') || '';
  const endDate = searchParams.get('end_date') || '';
  const sort = searchParams.get('sort') || 'checkin_at';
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
      const res = await getMyAttendances({
        start_date: startDate || undefined,
        end_date: endDate || undefined,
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
  }, [startDate, endDate, sort, dir, page]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const columns = [
    {
      key: 'checkin_at',
      label: 'Waktu Check-in',
      sortable: true,
      render: (row) => <span className="fw-semibold">{formatDateTime(row.checkin_at)}</span>,
    },
    {
      key: 'membership',
      label: 'Masa Membership',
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
      key: 'phase',
      label: 'Status',
      render: (row) => <StatusBadge status={row.membership?.phase || row.membership?.status} />,
    },
    {
      key: 'recorder',
      label: 'Dicatat Oleh',
      render: (row) => row.recorder?.name || 'Admin',
    },
  ];

  return (
    <div>
      <div className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-2 mb-4">
        <div>
          <h1 className="h3 fw-bold mb-1">Riwayat Presensi</h1>
          <p className="text-cosmic-muted small mb-0">
            Catatan kunjungan check-in Anda di FitGym.
          </p>
        </div>
        {meta?.total_visits !== undefined && (
          <div className="cosmic-card px-4 py-2 text-center">
            <div className="small text-cosmic-muted">Total Kunjungan</div>
            <div className="h4 fw-bold text-cosmic-gold mb-0">{meta.total_visits}</div>
          </div>
        )}
      </div>

      <Alert type="danger" message={error} onClose={() => setError('')} className="mb-3" />

      <div className="cosmic-card p-3 p-md-4">
        <div className="d-flex flex-wrap align-items-end gap-2 mb-3">
          <div>
            <label htmlFor="att-start" className="form-label small text-cosmic-muted mb-1">
              Dari Tanggal
            </label>
            <input
              id="att-start"
              type="date"
              className="form-control"
              value={startDate}
              onChange={(e) => updateParams({ start_date: e.target.value, page: 1 })}
            />
          </div>
          <div>
            <label htmlFor="att-end" className="form-label small text-cosmic-muted mb-1">
              Sampai Tanggal
            </label>
            <input
              id="att-end"
              type="date"
              className="form-control"
              value={endDate}
              onChange={(e) => updateParams({ end_date: e.target.value, page: 1 })}
            />
          </div>
          {(startDate || endDate) && (
            <button
              type="button"
              className="btn btn-cosmic-ghost"
              onClick={() => updateParams({ start_date: '', end_date: '', page: 1 })}
            >
              Reset Filter
            </button>
          )}
        </div>

        <DataTable
          columns={columns}
          data={rows}
          loading={loading}
          meta={meta}
          sort={sort}
          dir={dir}
          onSortChange={(nextSort, nextDir) => updateParams({ sort: nextSort, dir: nextDir, page: 1 })}
          onPageChange={(nextPage) => updateParams({ page: nextPage })}
          emptyTitle="Belum ada riwayat presensi"
          emptyDescription="Catatan check-in akan muncul setelah Anda berkunjung ke gym."
        />
      </div>
    </div>
  );
}
