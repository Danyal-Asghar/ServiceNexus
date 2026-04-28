import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { searchProviders, getCategories } from '../api/providers';
import ProviderCard from '../components/ProviderCard';
import { Search, SlidersHorizontal, X } from 'lucide-react';

export default function Providers() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [providers, setProviders] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);

  const [filters, setFilters] = useState({
    category: searchParams.get('category') || '',
    city: searchParams.get('city') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    minRating: searchParams.get('minRating') || '',
    sortBy: searchParams.get('sortBy') || 'rating',
    page: Number(searchParams.get('page')) || 1,
  });

  useEffect(() => {
    getCategories().then((res) => setCategories(res.data.categories || [])).catch(() => {});
  }, []);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const params = {};
        Object.entries(filters).forEach(([k, v]) => { if (v !== '') params[k] = v; });
        const { data } = await searchProviders(params);
        setProviders(data.providers || []);
        setPagination(data.pagination || { page: 1, pages: 1, total: 0 });
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    load();
  }, [filters]);

  const updateFilter = (key, value) => {
    const updated = { ...filters, [key]: value, page: 1 };
    setFilters(updated);
    const params = new URLSearchParams();
    Object.entries(updated).forEach(([k, v]) => { if (v !== '') params.set(k, v); });
    setSearchParams(params);
  };

  const clearFilters = () => {
    setFilters({ category: '', city: '', minPrice: '', maxPrice: '', minRating: '', sortBy: 'rating', page: 1 });
    setSearchParams({});
  };

  const goToPage = (p) => setFilters((prev) => ({ ...prev, page: p }));
  const hasActive = filters.category || filters.city || filters.minPrice || filters.maxPrice || filters.minRating;

  return (
    <div className="page">
      <div className="container">
        <div className="page-header">
          <h1>Find Service Providers</h1>
          <p>Browse {pagination.total} professionals across Islamabad &amp; Karachi</p>
        </div>

        <div className="search-bar card" id="provider-search-bar">
          <div className="search-bar-inner">
            <div className="search-bar-input">
              <Search size={18} />
              <select className="form-select" value={filters.category} onChange={(e) => updateFilter('category', e.target.value)}>
                <option value="">All Categories</option>
                {categories.map((c) => <option key={c._id} value={c.name}>{c.icon} {c.name}</option>)}
              </select>
            </div>
            <select className="form-select" value={filters.city} onChange={(e) => updateFilter('city', e.target.value)}>
              <option value="">All Cities</option>
              <option value="islamabad">Islamabad</option>
              <option value="karachi">Karachi</option>
            </select>
            <select className="form-select" value={filters.sortBy} onChange={(e) => updateFilter('sortBy', e.target.value)}>
              <option value="rating">Top Rated</option>
              <option value="reviews">Most Reviews</option>
              <option value="price_low">Price: Low→High</option>
              <option value="price_high">Price: High→Low</option>
            </select>
            <button className={`btn btn-sm ${showFilters ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setShowFilters(!showFilters)}>
              <SlidersHorizontal size={16} /> Filters
            </button>
            {hasActive && <button className="btn btn-sm btn-danger" onClick={clearFilters}><X size={16} /> Clear</button>}
          </div>
          {showFilters && (
            <div className="expanded-filters animate-fade-in">
              <div className="filter-group">
                <label>Min Price (Rs.)</label>
                <input type="number" className="form-input" placeholder="0" value={filters.minPrice} onChange={(e) => updateFilter('minPrice', e.target.value)} />
              </div>
              <div className="filter-group">
                <label>Max Price (Rs.)</label>
                <input type="number" className="form-input" placeholder="5000" value={filters.maxPrice} onChange={(e) => updateFilter('maxPrice', e.target.value)} />
              </div>
              <div className="filter-group">
                <label>Min Rating</label>
                <select className="form-select" value={filters.minRating} onChange={(e) => updateFilter('minRating', e.target.value)}>
                  <option value="">Any</option>
                  <option value="3">3+ Stars</option>
                  <option value="4">4+ Stars</option>
                  <option value="4.5">4.5+ Stars</option>
                </select>
              </div>
            </div>
          )}
        </div>

        {loading ? (
          <div className="loading-center"><div className="spinner" /></div>
        ) : providers.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🔍</div>
            <h3>No providers found</h3>
            <p>Try adjusting your filters or search in a different category.</p>
            <button className="btn btn-outline" onClick={clearFilters}>Clear Filters</button>
          </div>
        ) : (
          <>
            <div className="grid-3" style={{ marginTop: 24 }}>
              {providers.map((p) => <ProviderCard key={p._id} provider={p} />)}
            </div>
            {pagination.pages > 1 && (
              <div className="pagination">
                <button disabled={pagination.page <= 1} onClick={() => goToPage(pagination.page - 1)}>Previous</button>
                {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((p) => (
                  <button key={p} className={p === pagination.page ? 'active' : ''} onClick={() => goToPage(p)}>{p}</button>
                ))}
                <button disabled={pagination.page >= pagination.pages} onClick={() => goToPage(pagination.page + 1)}>Next</button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
