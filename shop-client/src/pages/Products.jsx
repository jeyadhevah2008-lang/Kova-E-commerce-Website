import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { apiRequest } from '../api';
import ProductCard from '../components/ProductCard';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorBanner from '../components/ErrorBanner';

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const category = searchParams.get('category') || 'all';
  const urlSearch = searchParams.get('search') || '';
  const sort = searchParams.get('sort') || 'newest';

  const [searchInput, setSearchInput] = useState(urlSearch);
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setSearchInput(urlSearch);
  }, [urlSearch]);

  useEffect(() => {
    apiRequest('/categories/list.php', { auth: false })
      .then((data) => setCategories(data.categories || []))
      .catch(() => setCategories([]));
  }, []);

  const updateParam = useCallback(
    (key, value) => {
      const next = new URLSearchParams(searchParams);
      if (!value || value === 'all' || (key === 'sort' && value === 'newest')) {
        next.delete(key);
      } else {
        next.set(key, value);
      }
      setSearchParams(next, { replace: true });
    },
    [searchParams, setSearchParams]
  );

  // Debounce search input into URL query param
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput.trim() !== urlSearch.trim()) {
        updateParam('search', searchInput.trim());
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput, urlSearch, updateParam]);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const query = new URLSearchParams();
      if (category && category !== 'all') query.set('category', category);
      if (urlSearch.trim()) query.set('search', urlSearch.trim());
      if (sort) query.set('sort', sort);

      const data = await apiRequest(`/products/list.php?${query.toString()}`, {
        auth: false,
      });
      setProducts(data.products || []);
    } catch (err) {
      setError(err.message || 'Could not load products.');
    } finally {
      setLoading(false);
    }
  }, [category, urlSearch, sort]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleClearFilters = () => {
    setSearchInput('');
    setSearchParams({}, { replace: true });
  };

  const hasFilters = category !== 'all' || urlSearch.trim() !== '' || sort !== 'newest';

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-zinc-900">
            All Products
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            {loading
              ? 'Loading catalog...'
              : `Showing ${products.length} ${products.length === 1 ? 'product' : 'products'}`}
          </p>
        </div>
        {hasFilters && (
          <button
            type="button"
            onClick={handleClearFilters}
            className="inline-flex w-fit items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-zinc-700 transition hover:bg-zinc-50"
          >
            <X className="h-3.5 w-3.5" />
            Reset filters
          </button>
        )}
      </div>

      {/* Filter bar */}
      <div className="mt-7 flex flex-col gap-3 rounded-2xl border border-zinc-200 bg-white p-4 md:flex-row md:items-center md:justify-between">
        <div className="relative flex-1 md:max-w-md">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400"
            strokeWidth={2}
          />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search products by name or keyword..."
            aria-label="Search products"
            className="w-full rounded-xl border border-zinc-200 bg-stone-50 py-2.5 pl-10 pr-4 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-zinc-900/10"
          />
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 shrink-0 text-zinc-400" />
            <select
              value={category}
              onChange={(e) => updateParam('category', e.target.value)}
              aria-label="Filter by category"
              className="w-full rounded-xl border border-zinc-200 bg-stone-50 px-3.5 py-2.5 text-sm font-medium text-zinc-800 focus:border-zinc-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-zinc-900/10 sm:w-44"
            >
              <option value="all">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.name}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <select
            value={sort}
            onChange={(e) => updateParam('sort', e.target.value)}
            aria-label="Sort products"
            className="w-full rounded-xl border border-zinc-200 bg-stone-50 px-3.5 py-2.5 text-sm font-medium text-zinc-800 focus:border-zinc-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-zinc-900/10 sm:w-44"
          >
            <option value="newest">Newest First</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="name_asc">Name: A to Z</option>
          </select>
        </div>
      </div>

      {/* Category pill chips */}
      {categories.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => updateParam('category', 'all')}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              category === 'all'
                ? 'bg-zinc-900 text-white'
                : 'border border-zinc-200 bg-white text-zinc-600 hover:border-zinc-400 hover:text-zinc-900'
            }`}
          >
            All
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => updateParam('category', cat.name)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                category.toLowerCase() === cat.name.toLowerCase()
                  ? 'bg-zinc-900 text-white'
                  : 'border border-zinc-200 bg-white text-zinc-600 hover:border-zinc-400 hover:text-zinc-900'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      )}

      {/* Results */}
      <div className="mt-8">
        {loading && <LoadingSpinner label="Fetching products..." />}
        {!loading && error && <ErrorBanner message={error} onRetry={fetchProducts} />}
        {!loading && !error && products.length === 0 && (
          <div className="rounded-2xl border border-dashed border-zinc-300 bg-white px-6 py-20 text-center">
            <p className="font-display text-lg font-bold text-zinc-900">
              No matching products found
            </p>
            <p className="mt-2 text-sm text-zinc-500">
              Try adjusting your search keywords or clearing your category filter.
            </p>
            <button
              type="button"
              onClick={handleClearFilters}
              className="mt-5 rounded-full bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-zinc-800"
            >
              View All Products
            </button>
          </div>
        )}
        {!loading && !error && products.length > 0 && (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
