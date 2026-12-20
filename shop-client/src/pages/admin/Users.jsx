import { useCallback, useEffect, useState } from 'react';
import { apiRequest, formatCurrency, formatDate } from '../../api';
import AdminLayout from '../../components/AdminLayout';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorBanner from '../../components/ErrorBanner';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await apiRequest('/admin/users.php');
      setUsers(data.users || []);
    } catch (err) {
      setError(err.message || 'Failed to load registered customers.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  return (
    <AdminLayout
      title="Users"
      subtitle="Read-only directory of registered customer accounts."
    >
      {error && <ErrorBanner message={error} onRetry={loadUsers} className="mb-4" />}

      {loading ? (
        <LoadingSpinner label="Loading customers..." />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white">
          {users.length === 0 ? (
            <div className="px-6 py-16 text-center text-sm text-zinc-500">
              No customers have registered yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] text-left text-sm">
                <thead className="border-b border-zinc-100 bg-stone-50 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                  <tr>
                    <th className="px-5 py-3.5">Customer</th>
                    <th className="px-5 py-3.5">Joined</th>
                    <th className="px-5 py-3.5 text-center">Orders</th>
                    <th className="px-5 py-3.5 text-right">Total Spent</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {users.map((user) => (
                    <tr key={user.id} className="transition hover:bg-stone-50/70">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-zinc-100 text-xs font-bold uppercase text-zinc-700">
                            {user.name?.charAt(0) || 'U'}
                          </span>
                          <div>
                            <p className="font-semibold text-zinc-900">{user.name}</p>
                            <p className="text-xs text-zinc-500">{user.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-zinc-500">
                        {formatDate(user.created_at)}
                      </td>
                      <td className="px-5 py-3.5 text-center font-medium text-zinc-700">
                        {user.orders_count}
                      </td>
                      <td className="px-5 py-3.5 text-right font-semibold text-zinc-900">
                        {formatCurrency(user.total_spent)}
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
