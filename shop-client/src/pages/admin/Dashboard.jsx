import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Package,
  ShoppingBag,
  Users,
  DollarSign,
  Plus,
  ArrowRight,
} from 'lucide-react';
import { apiRequest, formatCurrency, formatDate } from '../../api';
import AdminLayout from '../../components/AdminLayout';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorBanner from '../../components/ErrorBanner';

// Discrete Tailwind height classes so zero inline styles are used
const BAR_HEIGHT_CLASSES = [
  'h-1.5',
  'h-4',
  'h-7',
  'h-10',
  'h-14',
  'h-16',
  'h-20',
  'h-24',
  'h-28',
  'h-32',
  'h-36',
];

function getBarHeightClass(value, max) {
  if (!max || value <= 0) return BAR_HEIGHT_CLASSES[0];
  const ratio = Math.min(1, value / max);
  const idx = Math.max(1, Math.round(ratio * (BAR_HEIGHT_CLASSES.length - 1)));
  return BAR_HEIGHT_CLASSES[idx];
}

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [latestOrders, setLatestOrders] = useState([]);
  const [dailySales, setDailySales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadStats = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await apiRequest('/admin/stats.php');
      setStats(data.stats);
      setLatestOrders(data.latest_orders || []);
      setDailySales(data.daily_sales || []);
    } catch (err) {
      setError(err.message || 'Failed to load dashboard statistics.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  const maxRevenue = Math.max(0, ...dailySales.map((d) => Number(d.revenue) || 0));

  const cards = stats
    ? [
        {
          label: 'Total Products',
          value: stats.total_products,
          icon: Package,
          accent: 'bg-indigo-50 text-indigo-700',
          to: '/admin/products',
        },
        {
          label: 'Total Orders',
          value: stats.total_orders,
          icon: ShoppingBag,
          accent: 'bg-amber-50 text-amber-700',
          to: '/admin/orders',
        },
        {
          label: 'Total Users',
          value: stats.total_users,
          icon: Users,
          accent: 'bg-sky-50 text-sky-700',
          to: '/admin/users',
        },
        {
          label: 'Total Revenue',
          value: formatCurrency(stats.total_revenue),
          icon: DollarSign,
          accent: 'bg-emerald-50 text-emerald-700',
          to: '/admin/orders',
        },
      ]
    : [];

  return (
    <AdminLayout
      title="Dashboard"
      subtitle="Overview of store inventory, customers, and revenue."
      actions={
        <Link
          to="/admin/products/new"
          className="inline-flex items-center gap-1.5 rounded-full bg-zinc-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-zinc-800 sm:text-sm"
        >
          <Plus className="h-4 w-4" />
          Add Product
        </Link>
      }
    >
      {loading && <LoadingSpinner label="Loading dashboard metrics..." />}
      {!loading && error && <ErrorBanner message={error} onRetry={loadStats} />}

      {!loading && !error && stats && (
        <div className="space-y-6">
          {/* Stat cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {cards.map((card) => {
              const Icon = card.icon;
              return (
                <Link
                  key={card.label}
                  to={card.to}
                  className="group rounded-2xl border border-zinc-200 bg-white p-5 transition hover:border-zinc-300 hover:shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                      {card.label}
                    </span>
                    <div
                      className={`flex h-9 w-9 items-center justify-center rounded-xl ${card.accent}`}
                    >
                      <Icon className="h-4 w-4" strokeWidth={2} />
                    </div>
                  </div>
                  <p className="mt-4 font-display text-2xl font-extrabold tracking-tight text-zinc-900 sm:text-3xl">
                    {card.value}
                  </p>
                </Link>
              );
            })}
          </div>

          {/* 7-day sales chart */}
          {dailySales.length > 0 && (
            <section className="rounded-2xl border border-zinc-200 bg-white p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-base font-bold text-zinc-900">
                    Revenue — Last 7 Days
                  </h2>
                  <p className="text-xs text-zinc-500">
                    Excludes cancelled orders
                  </p>
                </div>
                <span className="text-sm font-bold text-zinc-900">
                  {formatCurrency(
                    dailySales.reduce((s, d) => s + Number(d.revenue || 0), 0)
                  )}
                </span>
              </div>

              <div className="mt-6 grid grid-cols-7 items-end gap-2 sm:gap-4">
                {dailySales.map((day) => (
                  <div key={day.date} className="flex flex-col items-center gap-2">
                    <span className="text-[10px] font-semibold text-zinc-500 sm:text-xs">
                      {day.revenue > 0 ? `$${Math.round(day.revenue)}` : '$0'}
                    </span>
                    <div className="flex h-36 w-full items-end justify-center">
                      <div
                        title={`${day.date}: ${formatCurrency(day.revenue)} (${day.orders_count} orders)`}
                        className={`w-full max-w-10 rounded-t-lg transition-all ${
                          day.revenue > 0 ? 'bg-zinc-900' : 'bg-zinc-200'
                        } ${getBarHeightClass(Number(day.revenue), maxRevenue)}`}
                      />
                    </div>
                    <span className="text-[11px] font-medium text-zinc-500">
                      {day.label}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Latest 5 orders */}
          <section className="overflow-hidden rounded-2xl border border-zinc-200 bg-white">
            <div className="flex items-center justify-between border-b border-zinc-100 px-5 py-4 sm:px-6">
              <div>
                <h2 className="font-display text-base font-bold text-zinc-900">
                  Latest 5 Orders
                </h2>
                <p className="text-xs text-zinc-500">Most recent customer purchases</p>
              </div>
              <Link
                to="/admin/orders"
                className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-900 hover:underline sm:text-sm"
              >
                View all
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {latestOrders.length === 0 ? (
              <div className="px-6 py-12 text-center text-sm text-zinc-500">
                No orders placed yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[560px] text-left text-sm">
                  <thead className="border-b border-zinc-100 bg-stone-50 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                    <tr>
                      <th className="px-5 py-3">Order</th>
                      <th className="px-5 py-3">Customer</th>
                      <th className="px-5 py-3">Date</th>
                      <th className="px-5 py-3">Status</th>
                      <th className="px-5 py-3 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100">
                    {latestOrders.map((order) => (
                      <tr key={order.id} className="transition hover:bg-stone-50/70">
                        <td className="px-5 py-3.5 font-semibold text-zinc-900">
                          <Link
                            to={`/admin/orders/${order.id}`}
                            className="hover:underline"
                          >
                            #{order.id}
                          </Link>
                        </td>
                        <td className="px-5 py-3.5">
                          <p className="font-medium text-zinc-900">
                            {order.customer_name}
                          </p>
                          <p className="text-xs text-zinc-500">{order.customer_email}</p>
                        </td>
                        <td className="px-5 py-3.5 text-zinc-500">
                          {formatDate(order.created_at)}
                        </td>
                        <td className="px-5 py-3.5">
                          <StatusBadge status={order.status} />
                        </td>
                        <td className="px-5 py-3.5 text-right font-semibold text-zinc-900">
                          {formatCurrency(order.total)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      )}
    </AdminLayout>
  );
}
