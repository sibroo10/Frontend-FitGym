import EmptyState from './EmptyState';
import Loading from './Loading';
import Pagination from './Pagination';

export default function DataTable({
  columns = [],
  data = [],
  loading = false,
  meta = null,
  sort = '',
  dir = 'desc',
  onSortChange,
  onPageChange,
  emptyTitle = 'Belum ada data',
  emptyDescription = 'Belum ada data yang sesuai dengan pencarian atau filter.',
  rowKey = (row) => row.id,
}) {
  const handleSort = (key) => {
    if (!onSortChange) return;
    const nextDir = sort === key && dir === 'asc' ? 'desc' : 'asc';
    onSortChange(key, nextDir);
  };

  if (loading) {
    return <Loading />;
  }

  if (!data || data.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  return (
    <div>
      <div className="table-responsive">
        <table className="table table-hover cosmic-table align-middle">
          <thead>
            <tr>
              {columns.map((col) => (
                <th key={col.key} className={col.headerClassName || ''}>
                  {col.sortable && onSortChange ? (
                    <button
                      type="button"
                      className="btn btn-link p-0 text-decoration-none text-reset fw-semibold d-inline-flex align-items-center gap-1 text-uppercase"
                      style={{ fontSize: 'inherit' }}
                      onClick={() => handleSort(col.sortKey || col.key)}
                    >
                      <span>{col.label}</span>
                      <i
                        className={`bi ${
                          sort === (col.sortKey || col.key)
                            ? dir === 'asc'
                              ? 'bi-arrow-up text-cosmic-gold'
                              : 'bi-arrow-down text-cosmic-gold'
                            : 'bi-arrow-down-up opacity-50'
                        }`}
                      />
                    </button>
                  ) : (
                    col.label
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row) => (
              <tr key={rowKey(row)}>
                {columns.map((col) => (
                  <td key={col.key} className={col.className || ''}>
                    {col.render ? col.render(row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pagination meta={meta} onPageChange={onPageChange} />
    </div>
  );
}
