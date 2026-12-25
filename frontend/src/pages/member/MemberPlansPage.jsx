import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { getApiErrorMessage } from '../../api/client';
import { getMemberPlans } from '../../api/member';
import Alert from '../../components/Alert';
import EmptyState from '../../components/EmptyState';
import Loading from '../../components/Loading';
import Pagination from '../../components/Pagination';
import SearchFilter from '../../components/SearchFilter';
import { formatRupiah } from '../../utils/format';

export default function MemberPlansPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const q = searchParams.get('q') || '';
  const sort = searchParams.get('sort') || 'price';
  const dir = searchParams.get('dir') || 'asc';
  const page = Number(searchParams.get('page') || 1);

  const [plans, setPlans] = useState([]);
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

  const fetchPlans = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getMemberPlans({
        q: q || undefined,
        sort,
        dir,
        page,
        per_page: 9,
      });
      setPlans(res.data || []);
      setMeta(res.meta || null);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [q, sort, dir, page]);

  useEffect(() => {
    fetchPlans();
  }, [fetchPlans]);

  return (
    <div>
      <div className="mb-4">
        <h1 className="h3 fw-bold mb-1">Paket Membership</h1>
        <p className="text-cosmic-muted small mb-0">
          Pilih paket yang sesuai dengan target latihan Anda dan lanjutkan ke checkout.
        </p>
      </div>

      <Alert type="danger" message={error} onClose={() => setError('')} className="mb-3" />

      <div className="cosmic-card p-3 p-md-4 mb-4">
        <SearchFilter
          searchValue={q}
          placeholder="Cari nama paket..."
          onSearchChange={(value) => updateParams({ q: value, page: 1 })}
        >
          <select
            className="form-select"
            style={{ width: 'auto', minWidth: 180 }}
            value={`${sort}:${dir}`}
            onChange={(e) => {
              const [nextSort, nextDir] = e.target.value.split(':');
              updateParams({ sort: nextSort, dir: nextDir, page: 1 });
            }}
            aria-label="Urutkan paket"
          >
            <option value="price:asc">Harga Termurah</option>
            <option value="price:desc">Harga Termahal</option>
            <option value="duration_days:asc">Durasi Terpendek</option>
            <option value="duration_days:desc">Durasi Terpanjang</option>
            <option value="name:asc">Nama A–Z</option>
          </select>
        </SearchFilter>

        {loading ? (
          <Loading text="Memuat daftar paket..." />
        ) : plans.length === 0 ? (
          <EmptyState
            icon="bi-box-seam"
            title="Paket tidak ditemukan"
            description="Belum ada paket membership aktif yang sesuai dengan pencarian."
          />
        ) : (
          <>
            <div className="row g-4">
              {plans.map((plan) => (
                <div className="col-12 col-md-6 col-lg-4" key={plan.id}>
                  <div className="cosmic-card cosmic-card-interactive p-4 h-100 d-flex flex-column">
                    <div className="d-flex align-items-center justify-content-between mb-3">
                      <span className="badge badge-soft-warning rounded-pill px-3 py-2">
                        {plan.duration_days} Hari
                      </span>
                      <i className="bi bi-stars text-cosmic-pink fs-5" />
                    </div>
                    <h2 className="h5 fw-bold mb-2">{plan.name}</h2>
                    <div className="h3 fw-bold text-cosmic-gold mb-3">
                      {formatRupiah(plan.price)}
                    </div>
                    <p className="small text-cosmic-muted flex-grow-1 mb-4">
                      {plan.description || 'Akses penuh ke fasilitas gym selama masa aktif paket.'}
                    </p>
                    <Link
                      to={`/member/checkout/${plan.id}`}
                      className="btn btn-cosmic-primary w-100 py-2"
                    >
                      <i className="bi bi-bag-check me-2" />
                      Pilih Paket
                    </Link>
                  </div>
                </div>
              ))}
            </div>
            <Pagination meta={meta} onPageChange={(nextPage) => updateParams({ page: nextPage })} />
          </>
        )}
      </div>
    </div>
  );
}
