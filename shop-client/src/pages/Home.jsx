import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck, Truck, RotateCcw } from 'lucide-react';
import { apiRequest } from '../api';
import ProductCard from '../components/ProductCard';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorBanner from '../components/ErrorBanner';

export default function Home() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadHomeData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [prodData, catData] = await Promise.all([
        apiRequest('/products/list.php?sort=newest&limit=8', { auth: false }),
        apiRequest('/categories/list.php', { auth: false }),
      ]);
      setProducts(prodData.products || []);
      setCategories(catData.categories || []);
    } catch (err) {
      setError(err.message || 'Failed to load store catalog.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHomeData();
  }, [loadHomeData]);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      {/* Hero Banner */}
      <section className="relative mt-6 overflow-hidden rounded-3xl border border-zinc-200 bg-stone-200">
        <img
          src="/hero-banner.jpg"
          alt="Curated everyday essentials on warm stone and oak desk"
          className="h-[420px] w-full object-cover object-center sm:h-[460px] lg:h-[500px]"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-stone-950/75 via-stone-900/45 to-transparent" />

        <div className="absolute inset-0 flex items-center px-6 sm:px-12 lg:px-16">
          <div className="max-w-lg">
            <p className="inline-flex rounded-full bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-white backdrop-blur-sm">
              New Collection
            </p>
            <h1 className="mt-4 font-display text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl">
              Everyday objects, thoughtfully made.
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-stone-200 sm:text-base">
              Minimalist electronics, heavyweight apparel, ceramic homeware, and durable daily carry built for calm living.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                to="/products"
                className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-zinc-900 shadow-sm transition hover:bg-stone-100"
              >
                Shop Collection
                <ArrowRight className="h-4 w-4" strokeWidth={2} />
              </Link>
              <Link
                to="/products?sort=price_asc"
                className="inline-flex items-center rounded-full border border-white/40 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/20"
              >
                Browse Essentials
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Value props strip */}
      <section className="mt-8 grid gap-4 sm:grid-cols-3">
        <div className="flex items-center gap-3.5 rounded-2xl border border-zinc-200/80 bg-white px-5 py-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-stone-100 text-zinc-800">
            <Truck className="h-5 w-5" strokeWidth={1.75} />
          </div>
          <div>
            <p className="text-sm font-semibold text-zinc-900">Fast Dispatch</p>
            <p className="text-xs text-zinc-500">Tracked delivery right to your door</p>
          </div>
        </div>
        <div className="flex items-center gap-3.5 rounded-2xl border border-zinc-200/80 bg-white px-5 py-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-stone-100 text-zinc-800">
            <ShieldCheck className="h-5 w-5" strokeWidth={1.75} />
          </div>
          <div>
            <p className="text-sm font-semibold text-zinc-900">Secure Orders</p>
            <p className="text-xs text-zinc-500">Authenticated checkout &amp; live stock</p>
          </div>
        </div>
        <div className="flex items-center gap-3.5 rounded-2xl border border-zinc-200/80 bg-white px-5 py-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-stone-100 text-zinc-800">
            <RotateCcw className="h-5 w-5" strokeWidth={1.75} />
          </div>
          <div>
            <p className="text-sm font-semibold text-zinc-900">30-Day Returns</p>
            <p className="text-xs text-zinc-500">Hassle-free exchanges on unused items</p>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="mt-14">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-zinc-900">
              Shop by Category
            </h2>
            <p className="mt-1 text-sm text-zinc-500">
              Explore essentials grouped by room and routine.
            </p>
          </div>
          <Link
            to="/products"
            className="hidden items-center gap-1 text-sm font-semibold text-zinc-900 hover:underline sm:inline-flex"
          >
            View all
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {!loading && categories.length > 0 && (
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/products?category=${encodeURIComponent(cat.name)}`}
                className="group flex flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-5 transition hover:border-zinc-900 hover:shadow-sm"
              >
                <p className="font-display text-base font-bold text-zinc-900">
                  {cat.name}
                </p>
                <div className="mt-4 flex items-center justify-between text-xs font-medium text-zinc-500">
                  <span>
                    {cat.product_count} {cat.product_count === 1 ? 'item' : 'items'}
                  </span>
                  <ArrowRight className="h-4 w-4 text-zinc-400 transition group-hover:translate-x-1 group-hover:text-zinc-900" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Featured Latest 8 Products */}
      <section className="mt-16">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-zinc-900">
              Featured Products
            </h2>
            <p className="mt-1 text-sm text-zinc-500">
              Our latest 8 arrivals, ready to ship.
            </p>
          </div>
          <Link
            to="/products"
            className="inline-flex items-center gap-1 text-sm font-semibold text-zinc-900 hover:underline"
          >
            See all
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading && <LoadingSpinner label="Loading featured products..." />}
        {!loading && error && (
          <ErrorBanner message={error} onRetry={loadHomeData} className="mt-6" />
        )}
        {!loading && !error && products.length === 0 && (
          <div className="mt-6 rounded-2xl border border-dashed border-zinc-300 bg-white py-16 text-center">
            <p className="text-sm font-medium text-zinc-600">
              No products available yet. Check back soon!
            </p>
          </div>
        )}
        {!loading && !error && products.length > 0 && (
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
