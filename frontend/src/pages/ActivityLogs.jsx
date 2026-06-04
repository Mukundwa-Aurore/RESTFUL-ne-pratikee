import { useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';
import { FiActivity, FiUser, FiFilter } from 'react-icons/fi';
import { useRealtime } from '../hooks/useRealtime';
import { DashboardSkeleton } from '../components/dashboard/shared';
import Pagination from '../components/Pagination';
import { buildListParams, DEFAULT_PAGE_SIZE, normalizePagination } from '../utils/pagination';

const ACTION_COLORS = {
  USER_LOGIN: 'bg-blue-100 text-blue-800',
  USER_LOGOUT: 'bg-gray-100 text-gray-700',
  USER_REGISTERED: 'bg-green-100 text-green-800',
  USER_ACCOUNT_CREATED: 'bg-purple-100 text-purple-800',
  INSPECTOR_ACCOUNT_CREATED: 'bg-indigo-100 text-indigo-800',
  PASSWORD_CHANGED: 'bg-amber-100 text-amber-800',
  PASSWORD_RESET_SELF: 'bg-amber-100 text-amber-800',
  INSPECTION_COMPLETED: 'bg-emerald-100 text-emerald-800',
  PDF_EXPORTED: 'bg-red-100 text-red-800',
};

const ACTION_FILTERS = [
  { value: '', label: 'All actions' },
  { value: 'USER_LOGIN', label: 'Login' },
  { value: 'USER_LOGOUT', label: 'Logout' },
  { value: 'PASSWORD_RESET_SELF', label: 'Password reset' },
  { value: 'INSPECTION_COMPLETED', label: 'Inspection completed' },
  { value: 'PDF_EXPORTED', label: 'PDF export' },
];

const ActivityLogs = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionFilter, setActionFilter] = useState('');
  const [pagination, setPagination] = useState({
    page: 1,
    pages: 1,
    total: 0,
    limit: DEFAULT_PAGE_SIZE,
  });

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    try {
      const qs = buildListParams({
        page: pagination.page,
        limit: pagination.limit,
        action: actionFilter,
      });
      const res = await api.get(`/activity-logs?${qs}`);
      setLogs(res.data.data);
      setPagination((p) => ({ ...p, ...normalizePagination(res.data.pagination, p) }));
    } catch {
      toast.error('Failed to load activity logs');
    } finally {
      setLoading(false);
    }
  }, [pagination.page, pagination.limit, actionFilter]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  useRealtime('realtime:update', (payload) => {
    if (payload?.type === 'activity') fetchLogs();
  }, [fetchLogs]);

  const handleFilterChange = (value) => {
    setActionFilter(value);
    setPagination((p) => ({ ...p, page: 1 }));
  };

  if (loading && logs.length === 0) return <DashboardSkeleton />;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-ink flex items-center gap-2">
          <FiActivity className="w-6 h-6 text-primary-700" />
          Activity Logs
        </h1>
        <p className="text-sm text-ink-muted mt-0.5">System-wide audit trail of important actions.</p>
      </div>

      <div className="card p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <FiFilter className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-subtle w-4 h-4 pointer-events-none" />
            <select
              value={actionFilter}
              onChange={(e) => handleFilterChange(e.target.value)}
              className="input-base pl-9 w-56 appearance-none"
              aria-label="Filter by action"
            >
              {ACTION_FILTERS.map((opt) => (
                <option key={opt.value || 'all'} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
          {actionFilter && (
            <button
              type="button"
              onClick={() => handleFilterChange('')}
              className="text-xs text-ink-muted hover:text-ink transition-colors"
            >
              Clear filter
            </button>
          )}
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-surface-container border-b border-border">
                <th className="text-left px-4 py-3 font-semibold text-ink-subtle">Timestamp</th>
                <th className="text-left px-4 py-3 font-semibold text-ink-subtle">Action</th>
                <th className="text-left px-4 py-3 font-semibold text-ink-subtle">User</th>
                <th className="text-left px-4 py-3 font-semibold text-ink-subtle">Details</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr
                  key={log.id}
                  className="border-b border-border last:border-0 hover:bg-surface-container/50 transition-colors"
                >
                  <td className="px-4 py-3 text-ink-muted whitespace-nowrap">
                    {new Date(log.createdAt).toLocaleString()}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`badge ${ACTION_COLORS[log.action] || 'bg-gray-100 text-gray-700'}`}>
                      {log.action.replace(/_/g, ' ')}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {log.user ? (
                      <div className="flex items-center gap-2">
                        <FiUser className="w-3.5 h-3.5 text-ink-subtle" />
                        <span>
                          {log.user.firstName} {log.user.lastName}
                        </span>
                        <span className="text-xs text-ink-subtle capitalize">({log.user.role?.toLowerCase()})</span>
                      </div>
                    ) : (
                      <span className="text-ink-subtle">System</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-ink-muted max-w-md truncate">{log.details || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {logs.length === 0 && !loading && (
            <p className="text-center py-12 text-ink-subtle">No activity recorded yet.</p>
          )}
        </div>

        <div className="px-4 pb-4">
          <Pagination
            page={pagination.page}
            pages={pagination.pages}
            total={pagination.total}
            limit={pagination.limit}
            onPageChange={(page) => setPagination((p) => ({ ...p, page }))}
          />
        </div>
      </div>
    </div>
  );
};

export default ActivityLogs;
