import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, ChevronUp, Package, ArrowRight } from 'lucide-react';
import { apiRequest, formatCurrency, formatDateTime } from '../api';
import StatusBadge from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorBanner from '../components/ErrorBanner';

export default function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [expandedId, setExpandedId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await apiRequest('/orders/mine.php');
      const list = data.orders || [];
      setOrders(list);
      if (list.length > 0) {
        setExpandedId(list[0].id);
      }
    } catch (err) {
      setError(err.message || 'Could not load your orders.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const toggleOrder = (orderId) => {
    setExpandedId((prev) => (prev === orderId ? null : orderId));
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div>
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-zinc-900">
          My Orders
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          Track the status of your recent purchases. Click any order to inspect its items.
        </p>
      </div>

      <div className="mt-8">
        {loading && <LoadingSpinner label="Loading your orders..." />}
        {!loading && error && <ErrorBanner message={error} onRetry={fetchOrders} />}

        {!loading && !error && orders.length === 0 && (
          <div className="rounded-2xl border border-dashed border-zinc-300 bg-white px-6 py-20 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-zinc-100 text-zinc-400">
              <Package className="h-6 w-6" strokeWidth={1.6} />
            </div>
            <h2 className="mt-4 font-display text-lg font-bold text-zinc-900">
              No orders yet
            </h2>
            <p className="mt-1.5 text-sm text-zinc-500">
              When you place an order, it will appear right here with live status updates.
            </p>
            <Link
              to="/products"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-zinc-900 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-zinc-800"
            >
              Start Shopping
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}

        {!loading && !error && orders.length > 0 && (
          <div className="space-y-4">
            {orders.map((order) => {
              const isOpen = expandedId === order.id;
              return (
                <div
                  key={order.id}
                  className="overflow-hidden rounded-2xl border border-zinc-200 bg-white transition hover:border-zinc-300"
                >
                  <button
                    type="button"
                    onClick={() => toggleOrder(order.id)}
                    aria-expanded={isOpen}
                    className="flex w-full flex-col gap-3 px-5 py-4 text-left sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="font-display text-base font-bold text-zinc-900">
                        Order #{order.id}
                      </span>
                      <StatusBadge status={order.status} />
                      <span className="text-xs text-zinc-500">
                        {formatDateTime(order.created_at)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-4 sm:justify-end">
                      <div className="text-left sm:text-right">
                        <p className="text-base font-bold text-zinc-900">
                          {formatCurrency(order.total)}
                        </p>
                        <p className="text-xs text-zinc-500">
                          {order.item_count} {order.item_count === 1 ? 'item' : 'items'}
                        </p>
                      </div>
                      {isOpen ? (
                        <ChevronUp className="h-5 w-5 text-zinc-400" />
                      ) : (
                        <ChevronDown className="h-5 w-5 text-zinc-400" />
                      )}
                    </div>
                  </button>

                  {isOpen && (
                    <div className="border-t border-zinc-100 bg-stone-50/70 px-5 py-4">
                      <div className="divide-y divide-zinc-200/70">
                        {order.items.map((item, idx) => (
                          <div
                            key={`${order.id}-${item.product_id}-${idx}`}
                            className="flex items-center gap-4 py-3"
                          >
                            <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-zinc-100">
                              {item.image_url ? (
                                <img
                                  src={item.image_url}
                                  alt={item.product_name}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <div className="flex h-full w-full items-center justify-center text-[10px] text-zinc-400">
                                  No img
                                </div>
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <Link
                                to={`/products/${item.product_id}`}
                                className="block truncate text-sm font-semibold text-zinc-900 hover:underline"
                              >
                                {item.product_name}
                              </Link>
                              <p className="text-xs text-zinc-500">
                                Qty {item.qty} &times; {formatCurrency(item.price)}
                              </p>
                            </div>
                            <p className="text-sm font-semibold text-zinc-900">
                              {formatCurrency(item.price * item.qty)}
                            </p>
                          </div>
                        ))}
                      </div>

                      <div className="mt-4 grid gap-3 border-t border-zinc-200 pt-4 text-xs text-zinc-600 sm:grid-cols-2">
                        <div>
                          <span className="font-semibold text-zinc-800">Deliver to:</span>{' '}
                          {order.name} ({order.phone})
                        </div>
                        <div className="sm:text-right">
                          <span className="font-semibold text-zinc-800">Address:</span>{' '}
                          {order.address}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
