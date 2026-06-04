import { useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';
import { validateCreateUser } from '../utils/validation';
import { getApiErrorMessage } from '../utils/apiErrors';
import FieldError from '../components/FieldError';
import { FiUsers, FiTrash2, FiPlus, FiX, FiKey, FiFilter } from 'react-icons/fi';
import { useRealtime } from '../hooks/useRealtime';
import Pagination from '../components/Pagination';
import { buildListParams, DEFAULT_PAGE_SIZE, normalizePagination } from '../utils/pagination';

const ROLE_CONFIG = {
  ADMIN:     { cls: 'bg-purple-100 text-purple-800', label: 'Admin' },
  INSPECTOR: { cls: 'bg-blue-100 text-blue-800',    label: 'Inspector' },
  USER:      { cls: 'bg-gray-100 text-gray-700',    label: 'User' },
};

const Spinner = () => (
  <div className="flex flex-col items-center justify-center h-64 gap-3">
    <div className="w-9 h-9 border-[3px] border-primary-100 border-t-primary-700 rounded-full animate-spin" />
    <p className="text-sm text-ink-subtle">Loading users…</p>
  </div>
);

const Users = () => {
  const [users, setUsers]           = useState([]);
  const [loading, setLoading]     = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [creating, setCreating]   = useState(false);
  const [form, setForm] = useState({
    firstName: '', lastName: '', email: '', role: 'USER', phone: '',
  });
  const [formErrors, setFormErrors] = useState({});
  const [roleFilter, setRoleFilter] = useState('');
  const [pagination, setPagination] = useState({
    page: 1,
    pages: 1,
    total: 0,
    limit: DEFAULT_PAGE_SIZE,
  });

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const qs = buildListParams({
        page: pagination.page,
        limit: pagination.limit,
        role: roleFilter,
      });
      const res = await api.get(`/users?${qs}`);
      setUsers(res.data.data);
      setPagination((p) => ({ ...p, ...normalizePagination(res.data.pagination, p) }));
    } catch {
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  }, [pagination.page, pagination.limit, roleFilter]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleRoleFilterChange = (value) => {
    setRoleFilter(value);
    setPagination((p) => ({ ...p, page: 1 }));
  };

  useRealtime('realtime:update', (payload) => {
    if (payload?.type === 'user_created' || payload?.type === 'user_updated') fetchUsers();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    const check = validateCreateUser(form);
    setFormErrors(check.errors);
    if (!check.valid) {
      toast.error(Object.values(check.errors)[0]);
      return;
    }
    setCreating(true);
    try {
      const res = await api.post('/users/create', {
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim().toLowerCase(),
        role: form.role,
        phone: form.phone.trim() || undefined,
      });
      toast.success('Account created successfully. Credentials sent via email.');
      if (res.data.devCredentials) {
        const { email, temporaryPassword } = res.data.devCredentials;
        toast(`Dev login: ${email} / ${temporaryPassword}`, { duration: 12000, icon: '🔑' });
        console.info('[Dev credentials]', res.data.devCredentials);
      }
      setShowCreate(false);
      setFormErrors({});
      setForm({ firstName: '', lastName: '', email: '', role: 'USER', phone: '' });
      fetchUsers();
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Failed to create account'));
    } finally {
      setCreating(false);
    }
  };

  const handleResetPassword = async (userId, email) => {
    if (!confirm(`Reset password and send new login credentials to ${email}?`)) return;
    try {
      const res = await api.post(`/users/${userId}/reset-password`);
      if (res.data.emailSent) {
        toast.success(`New password sent to ${res.data.emailSentTo || email}`);
      } else {
        toast.success(res.data.message || 'Password reset (check server logs for credentials)');
      }
      if (res.data.devCredentials) {
        toast(`Dev copy — Password: ${res.data.devCredentials.temporaryPassword}`, { duration: 15000, icon: '🔑' });
        console.info('[Dev credentials]', res.data.devCredentials);
      }
    } catch (error) {
      const msg = error.response?.data?.error || 'Failed to reset password';
      toast.error(msg);
      if (error.response?.data?.devCredentials) {
        toast(`Password was set. Dev copy: ${error.response.data.devCredentials.temporaryPassword}`, {
          duration: 15000,
          icon: '🔑',
        });
      }
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    try {
      await api.put(`/users/${userId}`, { role: newRole });
      toast.success(`Role updated to ${newRole}`);
      fetchUsers();
    } catch {
      toast.error('Failed to update role');
    }
  };

  const handleToggleActive = async (userId, isActive) => {
    try {
      await api.put(`/users/${userId}`, { isActive: !isActive });
      toast.success(`User ${isActive ? 'deactivated' : 'activated'}`);
      fetchUsers();
    } catch {
      toast.error('Operation failed');
    }
  };

  const handleDelete = async (userId) => {
    if (!confirm('Are you sure you want to delete this user?')) return;
    try {
      await api.delete(`/users/${userId}`);
      toast.success('User deleted');
      fetchUsers();
    } catch {
      toast.error('Failed to delete user');
    }
  };

  if (loading && users.length === 0) return <Spinner />;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-ink">User Management</h1>
          <p className="text-sm text-ink-muted mt-0.5">Create accounts, manage roles, and control access.</p>
        </div>
        <button type="button" onClick={() => setShowCreate(true)} className="btn-primary">
          <FiPlus className="w-4 h-4" /> Create Account
        </button>
      </div>

      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
          <div className="card p-6 w-full max-w-md modal-enter">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-ink">Create New Account</h2>
              <button type="button" onClick={() => setShowCreate(false)} className="p-1 rounded-lg hover:bg-surface-container">
                <FiX className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="space-y-4" noValidate>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-ink mb-1.5">First Name</label>
                  <input
                    type="text"
                    value={form.firstName}
                    onChange={(e) => {
                      setForm({ ...form, firstName: e.target.value });
                      if (formErrors.firstName) setFormErrors((p) => ({ ...p, firstName: undefined }));
                    }}
                    className={`input-base ${formErrors.firstName ? 'border-red-500' : ''}`}
                  />
                  <FieldError message={formErrors.firstName} />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-ink mb-1.5">Last Name</label>
                  <input
                    type="text"
                    value={form.lastName}
                    onChange={(e) => {
                      setForm({ ...form, lastName: e.target.value });
                      if (formErrors.lastName) setFormErrors((p) => ({ ...p, lastName: undefined }));
                    }}
                    className={`input-base ${formErrors.lastName ? 'border-red-500' : ''}`}
                  />
                  <FieldError message={formErrors.lastName} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-ink mb-1.5">Email</label>
                <input
                  type="text"
                  inputMode="email"
                  value={form.email}
                  onChange={(e) => {
                    setForm({ ...form, email: e.target.value.replace(/\s/g, '') });
                    if (formErrors.email) setFormErrors((p) => ({ ...p, email: undefined }));
                  }}
                  placeholder="user@company.com"
                  className={`input-base ${formErrors.email ? 'border-red-500' : ''}`}
                />
                <FieldError message={formErrors.email} />
              </div>
              <div>
                <label className="block text-sm font-semibold text-ink mb-1.5">Role</label>
                <select
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  className="input-base"
                >
                  <option value="USER">User</option>
                  <option value="INSPECTOR">Inspector</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-ink mb-1.5">Phone (optional)</label>
                <input
                  type="text"
                  value={form.phone}
                  onChange={(e) => {
                    setForm({ ...form, phone: e.target.value });
                    if (formErrors.phone) setFormErrors((p) => ({ ...p, phone: undefined }));
                  }}
                  className={`input-base ${formErrors.phone ? 'border-red-500' : ''}`}
                />
                <FieldError message={formErrors.phone} />
              </div>
              <p className="text-xs text-ink-subtle">
                A secure random password will be generated and emailed to the user automatically.
              </p>
              <div className="flex gap-3 pt-2">
                <button type="submit" disabled={creating} className="btn-primary flex-1">
                  {creating ? 'Creating…' : 'Create & Send Email'}
                </button>
                <button type="button" onClick={() => setShowCreate(false)} className="btn-ghost">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="card p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <FiFilter className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-subtle w-4 h-4 pointer-events-none" />
            <select
              value={roleFilter}
              onChange={(e) => handleRoleFilterChange(e.target.value)}
              className="input-base pl-9 w-44 appearance-none"
              aria-label="Filter by role"
            >
              <option value="">All roles</option>
              <option value="ADMIN">Admin</option>
              <option value="INSPECTOR">Inspector</option>
              <option value="USER">User</option>
            </select>
          </div>
          {roleFilter && (
            <button
              type="button"
              onClick={() => handleRoleFilterChange('')}
              className="text-xs text-ink-muted hover:text-ink transition-colors"
            >
              Clear filter
            </button>
          )}
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-surface-low border-b border-border">
                {['User', 'Email', 'Role', 'Status', 'Joined', 'Actions'].map((h) => (
                  <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-ink-subtle uppercase tracking-wider">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {users.map((u) => {
                const initials = `${u.firstName?.[0] ?? ''}${u.lastName?.[0] ?? ''}`.toUpperCase();
                const roleCfg  = ROLE_CONFIG[u.role] ?? { cls: 'bg-gray-100 text-gray-700', label: u.role };
                return (
                  <tr key={u.id} className="hover:bg-surface-low transition-colors">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary-700 flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
                          {initials}
                        </div>
                        <span className="text-sm font-semibold text-ink">
                          {u.firstName} {u.lastName}
                        </span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-sm text-ink-muted">{u.email}</td>
                    <td className="px-5 py-3.5">
                      <select
                        value={u.role}
                        onChange={(e) => handleRoleChange(u.id, e.target.value)}
                        className={`badge border-0 cursor-pointer appearance-none pr-1 ${roleCfg.cls}`}
                        aria-label="Change role"
                      >
                        <option value="USER">User</option>
                        <option value="INSPECTOR">Inspector</option>
                        <option value="ADMIN">Admin</option>
                      </select>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={`badge ${u.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-700'}`}>
                        {u.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-sm text-ink-muted">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleToggleActive(u.id, u.isActive)}
                          className={`text-xs font-semibold px-2.5 py-1 rounded-lg transition-colors ${
                            u.isActive
                              ? 'text-amber-700 hover:bg-amber-50'
                              : 'text-emerald-700 hover:bg-emerald-50'
                          }`}
                        >
                          {u.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleResetPassword(u.id, u.email)}
                          className="p-1.5 rounded-lg text-ink-subtle hover:bg-primary-50 hover:text-primary-700 transition-colors"
                          title="Reset password & email credentials"
                          aria-label="Reset password"
                        >
                          <FiKey className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(u.id)}
                          className="p-1.5 rounded-lg text-ink-subtle hover:bg-red-50 hover:text-red-600 transition-colors"
                          aria-label="Delete user"
                        >
                          <FiTrash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {users.length === 0 && !loading && (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <div className="w-14 h-14 rounded-full bg-surface-container flex items-center justify-center">
              <FiUsers className="w-6 h-6 text-ink-subtle" />
            </div>
            <p className="text-sm font-semibold text-ink-muted">No users found</p>
          </div>
        )}

        <div className="px-5 pb-4">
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

export default Users;
