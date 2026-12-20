import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { apiRequest, formatCurrency, formatDateTime } from '../../api';
import AdminLayout from '../../components/AdminLayout';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorBanner from '../../components/ErrorBanner';

const STATUS_OPTIONS = ['Pending', 'Shipped', 'Delivered', 'Cancelled'];

export default function OrderDetail() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState('Pending');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const loadOrder = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await apiRequest(`/orders/get.php?id=${encodeURIComponent(id)}`);
      setOrder(data.order);
      setSelectedStatus(data.order.status);
    } catch (err) {
      setError(err.message || 'Could not load order details.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadOrder();
  }, [loadOrder]);

  const handleStatusSave = async () => {
    if (!order || selectedStatus === order.status) return;
    setSaving(true);
    setError('');
    setNotice('');
    try {
      await apiRequest('/orders/status.php', {
        method: 'POST',
        body: { id: order.id, status: selectedStatus },
      });
      setOrder((prev) => ({ ...prev, status: selectedStatus }));
      setNotice(`Order #${order.id} updated to ${selectedStatus}.`);
    } catch (err) {
      setError(err.message || 'Failed to update status.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout
      title={order ? `Order #${order.id}` : 'Order Detail'}
      subtitle={order ? `Placed on ${formatDateTime(order.created_at)}` : ''}
      actions={
        <Link
          to="/admin/orders"
          className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-4 py-2 text-xs font-semibold text-zinc-700 transition hover:bg-zinc-50 sm:text-sm"
        >
          <ArrowLeft className="h-4 w-4" />
          All Orders
        </Link>
      }
    >
      {loading && <LoadingSpinner label="Loading order details..." />}
      {!loading && error && <ErrorBanner message={error} onRetry={loadOrder} className="mb-4" />}

      {notice && (
        <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
          {notice}
        </div>
      )}

      {!loading && order && (
        <div className="grid gap-6 lg:grid-cols-3 lg:items-start">
          {/* Items */}
          <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white lg:col-span-2">
            <div className="flex items-center justify-between border-b border-zinc-100 px-5 py-4">
              <h2 className="font-display text-base font-bold text-zinc-900">
                Order Items
              </h2>
              <StatusBadge status={order.status} />
            </div>

            <div className="divide-y divide-zinc-100">
              {order.items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-4 px-5 py-4"
                >
                  <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-zinc-100">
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
                    <p className="truncate text-sm font-semibold text-zinc-900">
                      {item.product_name}
                    </p>
                    <p className="mt-0.5 text-xs text-zinc-500">
                      {formatCurrency(item.price)} &times; {item.qty}
                    </p>
                  </div>
                  <p className="text-sm font-bold text-zinc-900">
                    {formatCurrency(item.subtotal)}
                  </p>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between border-t border-zinc-200 bg-stone-50 px-5 py-4">
              <span className="text-sm font-semibold text-zinc-700">Order Total</span>
              <span className="font-display text-xl font-extrabold text-zinc-900">
                {formatCurrency(order.total)}
              </span>
            </div>
          </div>

          {/* Customer & Status panel */}
          <div className="space-y-5">
            <div className="rounded-2xl border border-zinc-200 bg-white p-5">
              <h2 className="font-display text-sm font-bold text-zinc-900">
                Update Status
              </h2>
              <div className="mt-3 flex gap-2">
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="flex-1 rounded-xl border border-zinc-200 bg-stone-50 px-3 py-2 text-sm font-medium text-zinc-900 focus:border-zinc-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-zinc-900/10"
                >
                  {STATUS_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  disabled={saving || selectedStatus === order.status}
                  onClick={handleStatusSave}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  Save
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-zinc-200 bg-white p-5 text-sm">
              <h2 className="font-display text-sm font-bold text-zinc-900">
                Customer Information
              </h2>
              <dl className="mt-4 space-y-3">
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                    Account
                  </dt>
                  <dd className="mt-0.5 font-medium text-zinc-900">
                    {order.customer_name}
                  </dd>
                  <dd className="text-xs text-zinc-500">{order.customer_email}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                    Recipient &amp; Phone
                  </dt>
                  <dd className="mt-0.5 font-medium text-zinc-900">{order.name}</dd>
                  <dd className="text-zinc-600">{order.phone}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                    Delivery Address
                  </dt>
                  <dd className="mt-0.5 leading-relaxed text-zinc-700">
                    {order.address}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
