import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { CheckCircle2, ArrowRight, Package } from 'lucide-react';
import { apiRequest, formatCurrency } from '../api';
import StatusBadge from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorBanner from '../components/ErrorBanner';

export default function OrderConfirmation() {
  const { id } = useParams();
  const location = useLocation();
  const [order, setOrder] = useState(location.state?.order || null);
  const [loading, setLoading] = useState(!location.state?.order);
  const [error, setError] = useState('');

  useEffect(() => {
    if (order) return;
    let active = true;
    setLoading(true);
    apiRequest(`/orders/get.php?id=${encodeURIComponent(id)}`)
      .then((data) => {
        if (active) setOrder(data.order);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Unable to load order confirmation.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, order]);

  if (loading) return <LoadingSpinner fullScreen label="Loading order confirmation..." />;

  if (error || !order) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16">
        <ErrorBanner message={error || 'Order not found.'} />
        <Link
          to="/my-orders"
          className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-zinc-900 hover:underline"
        >
          Go to My Orders
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-14 sm:px-6">
      <div className="rounded-3xl border border-zinc-200 bg-white p-7 text-center shadow-sm sm:p-10">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
          <CheckCircle2 className="h-9 w-9" strokeWidth={1.75} />
        </div>
        <h1 className="mt-5 font-display text-2xl font-extrabold text-zinc-900 sm:text-3xl">
          Thank you for your order!
        </h1>
        <p className="mt-2 text-sm text-zinc-500">
          We&apos;ve received your order and reserved your items. You can track its status from My Orders.
        </p>

        <div className="mt-6 inline-flex items-center gap-3 rounded-full border border-zinc-200 bg-stone-50 px-5 py-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
            Order #{order.id}
          </span>
          <StatusBadge status={order.status} />
        </div>

        <div className="mt-8 rounded-2xl border border-zinc-100 bg-stone-50 p-5 text-left">
          <div className="grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Recipient
              </p>
              <p className="mt-0.5 font-medium text-zinc-900">{order.name}</p>
              <p className="text-zinc-600">{order.phone}</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Delivery Address
              </p>
              <p className="mt-0.5 text-zinc-700">{order.address}</p>
            </div>
          </div>

          {Array.isArray(order.items) && order.items.length > 0 && (
            <div className="mt-5 border-t border-zinc-200 pt-4">
              <ul className="space-y-2 text-sm">
                {order.items.map((item, idx) => (
                  <li key={`${item.product_id}-${idx}`} className="flex justify-between gap-4">
                    <span className="text-zinc-700">
                      {item.name || item.product_name} &times; {item.qty}
                    </span>
                    <span className="font-semibold text-zinc-900">
                      {formatCurrency(item.price * item.qty)}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex justify-between border-t border-zinc-200 pt-3 text-base font-bold text-zinc-900">
                <span>Total</span>
                <span>{formatCurrency(order.total)}</span>
              </div>
            </div>
          )}
        </div>

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            to="/my-orders"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-zinc-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-zinc-800"
          >
            <Package className="h-4 w-4" />
            View My Orders
          </Link>
          <Link
            to="/products"
            className="inline-flex items-center justify-center gap-2 rounded-full border border-zinc-200 bg-white px-6 py-3 text-sm font-semibold text-zinc-800 transition hover:bg-zinc-50"
          >
            Continue Shopping
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
