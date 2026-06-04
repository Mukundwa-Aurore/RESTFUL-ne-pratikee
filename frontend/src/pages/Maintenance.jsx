import { useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { FiTool, FiPlus, FiTrash2, FiAlertCircle } from 'react-icons/fi';
import { Modal, FormField, ModalActions } from './Extinguishers';
import Pagination from '../components/Pagination';
import { buildListParams, DEFAULT_PAGE_SIZE, normalizePagination } from '../utils/pagination';
import { validateMaintenanceForm, todayDateString, firstError } from '../utils/validation';

const DEFAULT_FORM = {
  extinguisherId: '', actionTaken: '', maintenanceDate: '',
  issuesIdentified: '', notes: '', recommendations: '',
};

const Spinner = () => (
  <div className="flex flex-col items-center justify-center h-64 gap-3">
    <div className="w-9 h-9 border-[3px] border-primary-100 border-t-primary-700 rounded-full animate-spin" />
    <p className="text-sm text-ink-subtle">Loading maintenance logs…</p>
  </div>
);

const Maintenance = () => {
  const { user } = useAuth();
  const [logs, setLogs]           = useState([]);
  const [loading, setLoading]     = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [extinguishers, setExtinguishers] = useState([]);
  const [formData, setFormData]   = useState(DEFAULT_FORM);
  const [formErrors, setFormErrors] = useState({});
  const todayMax = todayDateString();
  const [pagination, setPagination] = useState({
    page: 1,
    pages: 1,
    total: 0,
    limit: DEFAULT_PAGE_SIZE,
  });

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    try {
      const qs = buildListParams({ page: pagination.page, limit: pagination.limit });
      const res = await api.get(`/maintenance?${qs}`);
      setLogs(res.data.data);
      setPagination((p) => ({ ...p, ...normalizePagination(res.data.pagination, p) }));
    } catch {
      toast.error('Failed to load maintenance logs');
    } finally {
      setLoading(false);
    }
  }, [pagination.page, pagination.limit]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  const openModal = async () => {
    try {
      const res = await api.get('/extinguishers?limit=100');
      setExtinguishers(res.data.data);
      setFormErrors({});
      setShowModal(true);
    } catch {
      toast.error('Failed to load extinguishers');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const check = validateMaintenanceForm(formData);
    setFormErrors(check.errors);
    if (!check.valid) {
      toast.error(firstError(check.errors));
      return;
    }
    try {
      await api.post('/maintenance', formData);
      toast.success('Maintenance activity logged successfully');
      setShowModal(false);
      setFormData(DEFAULT_FORM);
      setFormErrors({});
      fetchLogs();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to log maintenance');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this maintenance log?')) return;
    try {
      await api.delete(`/maintenance/${id}`);
      toast.success('Maintenance log deleted');
      fetchLogs();
    } catch {
      toast.error('Failed to delete maintenance log');
    }
  };

  const canLog = user?.role === 'ADMIN' || user?.role === 'INSPECTOR';

  if (loading && logs.length === 0) return <Spinner />;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-ink">Maintenance Logs</h1>
          <p className="text-sm text-ink-muted mt-0.5">Record and review all maintenance activities.</p>
        </div>
        {canLog && (
          <button onClick={openModal} className="btn-primary">
            <FiPlus className="w-4 h-4" /> Log Maintenance
          </button>
        )}
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-surface-low border-b border-border">
                {['Extinguisher', 'Action Taken', 'Date', 'Performed By', 'Issues', 'Actions'].map((h) => (
                  <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-ink-subtle uppercase tracking-wider">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-surface-low transition-colors">
                  <td className="px-5 py-3.5">
                    <p className="text-sm font-semibold text-ink">{log.extinguisher.serialNumber}</p>
                    <p className="text-xs text-ink-subtle">{log.extinguisher.location}</p>
                  </td>
                  <td className="px-5 py-3.5">
                    <p className="text-sm text-ink max-w-xs truncate">{log.actionTaken}</p>
                  </td>
                  <td className="px-5 py-3.5 text-sm text-ink-muted">
                    {new Date(log.maintenanceDate).toLocaleDateString()}
                  </td>
                  <td className="px-5 py-3.5 text-sm text-ink-muted">
                    {log.performedBy.firstName} {log.performedBy.lastName}
                  </td>
                  <td className="px-5 py-3.5">
                    {log.issuesIdentified ? (
                      <span className="flex items-center gap-1 text-xs font-medium text-amber-700 bg-amber-50 px-2 py-1 rounded-lg">
                        <FiAlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                        {log.issuesIdentified}
                      </span>
                    ) : (
                      <span className="text-xs text-ink-subtle">None</span>
                    )}
                  </td>
                  <td className="px-5 py-3.5">
                    {user?.role === 'ADMIN' && (
                      <button
                        onClick={() => handleDelete(log.id)}
                        className="p-1.5 rounded-lg text-ink-subtle hover:bg-red-50 hover:text-red-600 transition-colors"
                        aria-label="Delete"
                      >
                        <FiTrash2 className="w-4 h-4" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {logs.length === 0 && !loading && (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <div className="w-14 h-14 rounded-full bg-surface-container flex items-center justify-center">
              <FiTool className="w-6 h-6 text-ink-subtle" />
            </div>
            <p className="text-sm font-semibold text-ink-muted">No maintenance logs yet</p>
            <p className="text-xs text-ink-subtle">Log a maintenance activity to keep records up to date.</p>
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

      {/* Modal */}
      {showModal && (
        <Modal title="Log Maintenance Activity" onClose={() => setShowModal(false)}>
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <FormField label="Fire Extinguisher" error={formErrors.extinguisherId}>
              <select
                value={formData.extinguisherId}
                onChange={(e) => {
                  setFormData({ ...formData, extinguisherId: e.target.value });
                  if (formErrors.extinguisherId) setFormErrors((p) => ({ ...p, extinguisherId: undefined }));
                }}
                className={`input-base appearance-none ${formErrors.extinguisherId ? 'border-red-500' : ''}`}
              >
                <option value="">Select extinguisher…</option>
                {extinguishers.map((ext) => (
                  <option key={ext.id} value={ext.id}>{ext.serialNumber} — {ext.location}</option>
                ))}
              </select>
            </FormField>

            <FormField label="Action Taken" error={formErrors.actionTaken}>
              <input
                type="text"
                value={formData.actionTaken}
                onChange={(e) => {
                  setFormData({ ...formData, actionTaken: e.target.value });
                  if (formErrors.actionTaken) setFormErrors((p) => ({ ...p, actionTaken: undefined }));
                }}
                placeholder="e.g., Pressure gauge replacement"
                className={`input-base ${formErrors.actionTaken ? 'border-red-500' : ''}`}
              />
            </FormField>

            <FormField label="Maintenance Date" error={formErrors.maintenanceDate}>
              <input
                type="date"
                max={todayMax}
                value={formData.maintenanceDate}
                onChange={(e) => {
                  setFormData({ ...formData, maintenanceDate: e.target.value });
                  if (formErrors.maintenanceDate) setFormErrors((p) => ({ ...p, maintenanceDate: undefined }));
                }}
                className={`input-base ${formErrors.maintenanceDate ? 'border-red-500' : ''}`}
              />
            </FormField>

            <FormField label="Issues Identified">
              <textarea value={formData.issuesIdentified} onChange={(e) => setFormData({ ...formData, issuesIdentified: e.target.value })} rows={2} placeholder="Describe any issues found…" className="input-base resize-none" />
            </FormField>

            <FormField label="Notes">
              <textarea value={formData.notes} onChange={(e) => setFormData({ ...formData, notes: e.target.value })} rows={2} className="input-base resize-none" />
            </FormField>

            <FormField label="Recommendations">
              <textarea value={formData.recommendations} onChange={(e) => setFormData({ ...formData, recommendations: e.target.value })} rows={2} className="input-base resize-none" />
            </FormField>

            <ModalActions onCancel={() => setShowModal(false)} submitLabel="Log Activity" />
          </form>
        </Modal>
      )}
    </div>
  );
};

export default Maintenance;
