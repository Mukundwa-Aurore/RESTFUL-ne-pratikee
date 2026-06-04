import { useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { useRealtime } from '../hooks/useRealtime';
import { FiFilter } from 'react-icons/fi';
import Pagination from '../components/Pagination';
import { buildListParams, DEFAULT_PAGE_SIZE, normalizePagination } from '../utils/pagination';

const STATUS_CLS = {
  PENDING: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300',
  APPROVED: 'bg-emerald-100 text-emerald-800',
  REJECTED: 'bg-red-100 text-red-800',
  DELIVERED: 'bg-blue-100 text-blue-800',
};

const Orders = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [adminRemarks, setAdminRemarks] = useState({});
  const [statusFilter, setStatusFilter] = useState('');
  const [pagination, setPagination] = useState({
    page: 1,
    pages: 1,
    total: 0,
    limit: DEFAULT_PAGE_SIZE,
  });

  const fetchOrders = useCallback(() => {
    setLoading(true);
    const url = isAdmin ? '/orders' : '/orders/my';
    const qs = buildListParams({
      page: pagination.page,
      limit: pagination.limit,
      status: statusFilter,
    });
    api
      .get(`${url}?${qs}`)
      .then((res) => {
        setOrders(res.data.data);
        setPagination((p) => ({ ...p, ...normalizePagination(res.data.pagination, p) }));
      })
      .catch(() => toast.error('Failed to load orders'))
      .finally(() => setLoading(false));
  }, [isAdmin, pagination.page, pagination.limit, statusFilter]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  useRealtime('realtime:update', (p) => {
    if (p?.type === 'order' || p?.type === 'order_status') fetchOrders();
  }, [fetchOrders]);

  const handleStatusFilterChange = (value) => {
    setStatusFilter(value);
    setPagination((p) => ({ ...p, page: 1 }));
  };

  const updateStatus = async (id, status) => {
    try {
      await api.put(`/orders/${id}/status`, { status, adminRemarks: adminRemarks[id] || '' });
      toast.success(
        status === 'APPROVED'
          ? 'Order approved'
          : status === 'REJECTED'
            ? 'Order rejected'
            : 'Order marked delivered'
      );
      fetchOrders();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Action failed');
    }
  };

  if (loading && orders.length === 0) return <div className="skeleton h-64 rounded-xl" />;

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-ink dark:text-white">
        {isAdmin ? 'Order Management' : 'My Orders'}
      </h1>

      <div className="card p-4 dark:bg-gray-800 dark:border-gray-700">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <FiFilter className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-subtle w-4 h-4 pointer-events-none" />
            <select
              value={statusFilter}
              onChange={(e) => handleStatusFilterChange(e.target.value)}
              className="input-base pl-9 w-48 appearance-none dark:bg-gray-900"
              aria-label="Filter by status"
            >
              <option value="">All statuses</option>
              <option value="PENDING">Pending</option>
              <option value="APPROVED">Approved</option>
              <option value="REJECTED">Rejected</option>
              <option value="DELIVERED">Delivered</option>
            </select>
          </div>
          {statusFilter && (
            <button
              type="button"
              onClick={() => handleStatusFilterChange('')}
              className="text-xs text-ink-muted hover:text-ink transition-colors"
            >
              Clear filter
            </button>
          )}
        </div>
      </div>

      {orders.map((order) => (
        <div key={order.id} className="card p-5 dark:bg-gray-800 dark:border-gray-700">
          <div className="flex flex-wrap justify-between gap-2 mb-3">
            <div>
              <p className="font-bold text-ink dark:text-white">#{order.orderNumber}</p>
              {!isAdmin && <p className="text-xs text-ink-subtle">{new Date(order.createdAt).toLocaleString()}</p>}
              {isAdmin && (
                <p className="text-sm text-ink-muted">
                  {order.customer?.firstName} {order.customer?.lastName} — {order.customer?.email}
                </p>
              )}
            </div>
            <span className={`badge ${STATUS_CLS[order.status]}`}>{order.status}</span>
          </div>
          <ul className="text-sm text-ink-muted dark:text-gray-300 space-y-1 mb-3">
            {order.items?.map((item) => (
              <li key={item.id}>
                {item.extinguisher?.productName || item.extinguisher?.serialNumber} × {item.quantity} — $
                {(item.quantity * item.unitPrice).toFixed(2)}
              </li>
            ))}
          </ul>
          <p className="font-semibold dark:text-white">Total: ${order.totalAmount?.toFixed(2)}</p>
          {order.adminRemarks && (
            <p className="text-sm text-ink-subtle mt-2">Admin: {order.adminRemarks}</p>
          )}
          {isAdmin && order.status === 'PENDING' && (
            <div className="mt-4 flex flex-wrap gap-2">
              <input
                type="text"
                placeholder="Remarks (optional)"
                className="input-base flex-1 min-w-[200px] dark:bg-gray-900"
                value={adminRemarks[order.id] || ''}
                onChange={(e) => setAdminRemarks({ ...adminRemarks, [order.id]: e.target.value })}
              />
              <button
                type="button"
                onClick={() => updateStatus(order.id, 'APPROVED')}
                className="btn-primary text-sm bg-emerald-600 hover:bg-emerald-700"
              >
                Approve
              </button>
              <button
                type="button"
                onClick={() => updateStatus(order.id, 'REJECTED')}
                className="btn-ghost text-sm text-red-600"
              >
                Reject
              </button>
            </div>
          )}
          {isAdmin && order.status === 'APPROVED' && (
            <button
              type="button"
              onClick={() => updateStatus(order.id, 'DELIVERED')}
              className="btn-primary text-sm mt-3"
            >
              Mark Delivered
            </button>
          )}
        </div>
      ))}

      {orders.length === 0 && !loading && (
        <p className="text-center text-ink-subtle py-12">No orders found.</p>
      )}

      <Pagination
        page={pagination.page}
        pages={pagination.pages}
        total={pagination.total}
        limit={pagination.limit}
        onPageChange={(page) => setPagination((p) => ({ ...p, page }))}
      />
    </div>
  );
};

export default Orders;
