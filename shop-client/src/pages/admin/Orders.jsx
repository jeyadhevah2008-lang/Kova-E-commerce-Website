import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye } from 'lucide-react';
import { apiRequest, formatCurrency, formatDateTime } from '../../api';
import AdminLayout from '../../components/AdminLayout';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorBanner from '../../components/ErrorBanner';

const STATUS_OPTIONS = ['Pending', 'Shipped', 'Delivered', 'Cancelled'];

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const qs =
        statusFilter !== 'All' ? `?status=${encodeURIComponent(statusFilter)}` : '';
      const data = await apiRequest(`/orders/list.php${qs}`);
      setOrders(data.orders || []);
    } catch (err) {
      setError(err.message || 'Failed to load orders.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleStatusChange = async (orderId, nextStatus) => {
    setUpdatingId(orderId);
    setError('');
    try {
      await apiRequest('/orders/status.php', {
        method: 'POST',
        body: { id: orderId, status: nextStatus },
      });
      setOrders((prev) => {
        const updated = prev.map((o) =>
          o.id === orderId ? { ...o, status: nextStatus } : o
        );
        return statusFilter === 'All'
          ? updated
          : updated.filter((o) => o.status === statusFilter);
      });
    } catch (err) {
      setError(err.message || 'Failed to update order status.');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <AdminLayout
      title="Orders"
      subtitle="Review customer orders, filter by status, and update fulfillment."
    >
      {/* Status filter chips */}
      <div className="mb-5 flex flex-wrap gap-2">
        {['All', ...STATUS_OPTIONS].map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setStatusFilter(status)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              statusFilter === status
                ? 'bg-zinc-900 text-white'
                : 'border border-zinc-200 bg-white text-zinc-600 hover:border-zinc-400 hover:text-zinc-900'
            }`}
          >
            {status}
          </button>
        ))}
      </div>

      {error && <ErrorBanner message={error} onRetry={loadOrders} className="mb-4" />}

      {loading ? (
        <LoadingSpinner label="Loading orders..." />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white">
          {orders.length === 0 ? (
            <div className="px-6 py-16 text-center text-sm text-zinc-500">
              No orders found{statusFilter !== 'All' ? ` with status "${statusFilter}"` : ''}.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[740px] text-left text-sm">
                <thead className="border-b border-zinc-100 bg-stone-50 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                  <tr>
                    <th className="px-5 py-3.5">Order</th>
                    <th className="px-5 py-3.5">Customer</th>
                    <th className="px-5 py-3.5">Date</th>
                    <th className="px-5 py-3.5 text-right">Total</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5">Update</th>
                    <th className="px-5 py-3.5 text-right">Detail</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {orders.map((order) => (
                    <tr key={order.id} className="transition hover:bg-stone-50/70">
                      <td className="px-5 py-3.5 font-semibold text-zinc-900">
                        #{order.id}
                        <p className="text-xs font-normal text-zinc-400">
                          {order.item_count} {order.item_count === 1 ? 'item' : 'items'}
                        </p>
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-zinc-900">{order.customer_name}</p>
                        <p className="text-xs text-zinc-500">{order.customer_email}</p>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-zinc-500">
                        {formatDateTime(order.created_at)}
                      </td>
                      <td className="px-5 py-3.5 text-right font-semibold text-zinc-900">
                        {formatCurrency(order.total)}
                      </td>
                      <td className="px-5 py-3.5">
                        <StatusBadge status={order.status} />
                      </td>
                      <td className="px-5 py-3.5">
                        <select
                          aria-label={`Update status for order ${order.id}`}
                          value={order.status}
                          disabled={updatingId === order.id}
                          onChange={(e) => handleStatusChange(order.id, e.target.value)}
                          className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-zinc-800 focus:border-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900/10 disabled:opacity-50"
                        >
                          {STATUS_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <Link
                          to={`/admin/orders/${order.id}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-700 transition hover:bg-zinc-50"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </AdminLayout>
  );
}
