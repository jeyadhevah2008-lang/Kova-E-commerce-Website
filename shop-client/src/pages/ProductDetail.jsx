import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  Minus,
  Plus,
  ShoppingBag,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { apiRequest, formatCurrency } from '../api';
import { useCart } from '../context/CartContext';
import ProductCard from '../components/ProductCard';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorBanner from '../components/ErrorBanner';

export default function ProductDetail() {
  const { id } = useParams();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchProduct = useCallback(async () => {
    setLoading(true);
    setError('');
    setQty(1);
    setAdded(false);
    try {
      const data = await apiRequest(`/products/get.php?id=${encodeURIComponent(id)}`, {
        auth: false,
      });
      setProduct(data.product);
      setRelated(data.related || []);
    } catch (err) {
      setError(err.message || 'Product could not be loaded.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchProduct();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [fetchProduct]);

  const handleAddToCart = () => {
    if (!product || product.stock <= 0) return;
    addToCart(product, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  if (loading) return <LoadingSpinner fullScreen label="Loading product details..." />;

  if (error || !product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <Link
          to="/products"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-600 hover:text-zinc-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Products
        </Link>
        <ErrorBanner
          message={error || 'Product not found.'}
          onRetry={fetchProduct}
          className="mt-6"
        />
      </div>
    );
  }

  const outOfStock = Number(product.stock) <= 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <nav className="mb-6 flex items-center gap-2 text-xs font-medium text-zinc-500">
        <Link to="/" className="hover:text-zinc-900">
          Home
        </Link>
        <span>/</span>
        <Link to="/products" className="hover:text-zinc-900">
          Products
        </Link>
        <span>/</span>
        <Link
          to={`/products?category=${encodeURIComponent(product.category_name)}`}
          className="hover:text-zinc-900"
        >
          {product.category_name}
        </Link>
        <span>/</span>
        <span className="truncate text-zinc-900">{product.name}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
        {/* Image */}
        <div className="overflow-hidden rounded-3xl border border-zinc-200 bg-zinc-100">
          {product.image_url ? (
            <img
              src={product.image_url}
              alt={product.name}
              className="aspect-square w-full object-cover"
            />
          ) : (
            <div className="flex aspect-square items-center justify-center text-sm text-zinc-400">
              No product image
            </div>
          )}
        </div>

        {/* Info */}
        <div className="flex flex-col justify-center">
          <p className="text-xs font-bold uppercase tracking-widest text-zinc-400">
            {product.category_name}
          </p>
          <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-zinc-900 sm:text-4xl">
            {product.name}
          </h1>

          <div className="mt-5 flex flex-wrap items-center gap-4">
            <span className="text-3xl font-bold text-zinc-900">
              {formatCurrency(product.price)}
            </span>
            {outOfStock ? (
              <span className="rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700 ring-1 ring-inset ring-rose-200">
                Out of Stock
              </span>
            ) : (
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-200">
                In Stock ({product.stock} available)
              </span>
            )}
          </div>

          <p className="mt-6 text-sm leading-relaxed text-zinc-600 sm:text-base">
            {product.description}
          </p>

          {/* Quantity & CTA */}
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="inline-flex w-fit items-center rounded-full border border-zinc-200 bg-white">
              <button
                type="button"
                disabled={outOfStock || qty <= 1}
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="flex h-12 w-12 items-center justify-center text-zinc-600 transition hover:text-zinc-900 disabled:opacity-40"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="min-w-10 text-center text-base font-semibold text-zinc-900">
                {qty}
              </span>
              <button
                type="button"
                disabled={outOfStock || qty >= product.stock}
                onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
                aria-label="Increase quantity"
                className="flex h-12 w-12 items-center justify-center text-zinc-600 transition hover:text-zinc-900 disabled:opacity-40"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              disabled={outOfStock}
              onClick={handleAddToCart}
              className={`inline-flex flex-1 items-center justify-center gap-2 rounded-full px-8 py-3.5 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:bg-zinc-300 ${
                added
                  ? 'bg-emerald-600 hover:bg-emerald-700'
                  : 'bg-zinc-900 hover:bg-zinc-800'
              }`}
            >
              {added ? (
                <>
                  <Check className="h-4 w-4" strokeWidth={2.5} />
                  Added to Cart
                </>
              ) : (
                <>
                  <ShoppingBag className="h-4 w-4" strokeWidth={2} />
                  {outOfStock ? 'Out of Stock' : 'Add to Cart'}
                </>
              )}
            </button>
          </div>

          {added && (
            <div className="mt-3 flex items-center gap-4 text-sm">
              <Link to="/cart" className="font-semibold text-zinc-900 underline">
                View Cart
              </Link>
              <Link to="/checkout" className="font-semibold text-zinc-600 hover:text-zinc-900">
                Proceed to Checkout
              </Link>
            </div>
          )}

          {/* Guarantees */}
          <div className="mt-9 grid gap-3 border-t border-zinc-200 pt-6 sm:grid-cols-2">
            <div className="flex items-center gap-3 text-sm text-zinc-600">
              <Truck className="h-4 w-4 shrink-0 text-zinc-900" strokeWidth={1.75} />
              Ships within 1–2 business days
            </div>
            <div className="flex items-center gap-3 text-sm text-zinc-600">
              <ShieldCheck className="h-4 w-4 shrink-0 text-zinc-900" strokeWidth={1.75} />
              1-year quality guarantee
            </div>
          </div>
        </div>
      </div>

      {/* Related products */}
      {related.length > 0 && (
        <section className="mt-20 border-t border-zinc-200 pt-12">
          <h2 className="font-display text-2xl font-bold tracking-tight text-zinc-900">
            Related Products
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
