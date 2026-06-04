import { useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { FiSearch, FiPlus, FiCheckCircle, FiTrash2, FiFilter } from 'react-icons/fi';
import { Modal, FormField, ModalActions } from './Extinguishers';
import Pagination from '../components/Pagination';
import { buildListParams, DEFAULT_PAGE_SIZE, normalizePagination } from '../utils/pagination';
import {
  validateInspectionScheduleForm,
  validateInspectionCompleteForm,
  todayDateString,
  firstError,
} from '../utils/validation';

const STATUS_CONFIG = {
  PENDING:   { label: 'Pending',   cls: 'bg-blue-100 text-blue-800' },
  COMPLETED: { label: 'Completed', cls: 'bg-emerald-100 text-emerald-800' },
  OVERDUE:   { label: 'Overdue',   cls: 'bg-red-100 text-red-800' },
  CANCELLED: { label: 'Cancelled', cls: 'bg-gray-100 text-gray-600' },
};

const Spinner = () => (
  <div className="flex flex-col items-center justify-center h-64 gap-3">
    <div className="w-9 h-9 border-[3px] border-primary-100 border-t-primary-700 rounded-full animate-spin" />
    <p className="text-sm text-ink-subtle">Loading inspections…</p>
  </div>
);

const Inspections = () => {
  const { user } = useAuth();
  const [inspections, setInspections]           = useState([]);
  const [loading, setLoading]                   = useState(true);
  const [showModal, setShowModal]               = useState(false);
  const [showCompleteModal, setShowCompleteModal] = useState(false);
  const [selectedInspection, setSelectedInspection] = useState(null);
  const [extinguishers, setExtinguishers]       = useState([]);
  const [inspectors, setInspectors]             = useState([]);
  const [filter, setFilter]                     = useState('');
  const [pagination, setPagination] = useState({
    page: 1,
    pages: 1,
    total: 0,
    limit: DEFAULT_PAGE_SIZE,
  });

  const [formData, setFormData] = useState({
    extinguisherId: '', inspectorId: '', scheduledDate: '', scheduledTime: '', notes: '',
  });
  const [completeData, setCompleteData] = useState({ result: '', notes: '' });
  const [scheduleErrors, setScheduleErrors] = useState({});
  const [completeErrors, setCompleteErrors] = useState({});
  const todayMin = todayDateString();

  const fetchInspections = useCallback(async () => {
    setLoading(true);
    try {
      const qs = buildListParams({
        page: pagination.page,
        limit: pagination.limit,
        status: filter,
      });
      const res = await api.get(`/inspections?${qs}`);
      setInspections(res.data.data);
      setPagination((p) => ({ ...p, ...normalizePagination(res.data.pagination, p) }));
    } catch {
      toast.error('Failed to load inspections');
    } finally {
      setLoading(false);
    }
  }, [pagination.page, pagination.limit, filter]);

  useEffect(() => {
    fetchInspections();
  }, [fetchInspections]);

  const handleFilterChange = (value) => {
    setFilter(value);
    setPagination((p) => ({ ...p, page: 1 }));
  };

  const openScheduleModal = async () => {
    try {
      const extRes = await api.get('/extinguishers?limit=100');
      setExtinguishers(extRes.data.data);
      if (user.role === 'ADMIN') {
        const userRes = await api.get('/users?role=INSPECTOR&limit=100');
        setInspectors(userRes.data.data);
      } else if (user.role === 'USER') {
        const inspRes = await api.get('/users/inspectors');
        setInspectors(inspRes.data.data);
      }
      setScheduleErrors({});
      setShowModal(true);
    } catch {
      toast.error('Failed to load data');
    }
  };

  const handleSchedule = async (e) => {
    e.preventDefault();
    const check = validateInspectionScheduleForm(formData);
    setScheduleErrors(check.errors);
    if (!check.valid) {
      toast.error(firstError(check.errors));
      return;
    }
    try {
      await api.post('/inspections', { ...formData });
      toast.success(user.role === 'USER' ? 'Inspection request submitted' : 'Inspection scheduled. Inspector has been notified.');
      setShowModal(false);
      setFormData({ extinguisherId: '', inspectorId: '', scheduledDate: '', scheduledTime: '', notes: '' });
      setScheduleErrors({});
      fetchInspections();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to schedule');
    }
  };

  const handleComplete = async (e) => {
    e.preventDefault();
    const check = validateInspectionCompleteForm(completeData);
    setCompleteErrors(check.errors);
    if (!check.valid) {
      toast.error(firstError(check.errors));
      return;
    }
    try {
      await api.put(`/inspections/${selectedInspection.id}/complete`, completeData);
      toast.success('Inspection completed successfully');
      setShowCompleteModal(false);
      setSelectedInspection(null);
      setCompleteData({ result: '', notes: '' });
      setCompleteErrors({});
      fetchInspections();
    } catch {
      toast.error('Failed to complete inspection');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this inspection?')) return;
    try {
      await api.delete(`/inspections/${id}`);
      toast.success('Inspection deleted');
      fetchInspections();
    } catch {
      toast.error('Failed to delete inspection');
    }
  };

  if (loading && inspections.length === 0) return <Spinner />;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-ink">
            {user.role === 'USER' ? 'My Inspection Requests' : user.role === 'INSPECTOR' ? 'My Inspections' : 'Inspections'}
          </h1>
          <p className="text-sm text-ink-muted mt-0.5">
            {user.role === 'USER'
              ? 'Request an inspection when equipment needs attention.'
              : user.role === 'INSPECTOR'
                ? 'Complete inspections assigned to you in the field.'
                : 'Schedule, assign, and oversee all inspections.'}
          </p>
        </div>
        {(user.role === 'ADMIN' || user.role === 'USER') && (
          <button onClick={openScheduleModal} className="btn-primary">
            <FiPlus className="w-4 h-4" />
            {user.role === 'USER' ? 'Request Inspection' : 'Schedule Inspection'}
          </button>
        )}
      </div>

      {/* Filter */}
      <div className="card p-4">
        <div className="flex items-center gap-3">
          <div className="relative">
            <FiFilter className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-subtle w-4 h-4 pointer-events-none" />
            <select
              value={filter}
              onChange={(e) => handleFilterChange(e.target.value)}
              className="input-base pl-9 w-48 appearance-none"
            >
              <option value="">All Statuses</option>
              <option value="PENDING">Pending</option>
              <option value="COMPLETED">Completed</option>
              <option value="OVERDUE">Overdue</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>
          {filter && (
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

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-surface-low border-b border-border">
                {['Extinguisher', 'Inspector', 'Date', 'Time', 'Status', 'Actions'].map((h) => (
                  <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-ink-subtle uppercase tracking-wider">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {inspections.map((insp) => (
                <tr key={insp.id} className="hover:bg-surface-low transition-colors">
                  <td className="px-5 py-3.5">
                    <p className="text-sm font-semibold text-ink">{insp.extinguisher.serialNumber}</p>
                    <p className="text-xs text-ink-subtle">{insp.extinguisher.location}</p>
                  </td>
                  <td className="px-5 py-3.5 text-sm text-ink-muted">
                    {insp.inspector.firstName} {insp.inspector.lastName}
                  </td>
                  <td className="px-5 py-3.5 text-sm text-ink-muted">
                    {new Date(insp.scheduledDate).toLocaleDateString()}
                  </td>
                  <td className="px-5 py-3.5 text-sm text-ink-muted">{insp.scheduledTime}</td>
                  <td className="px-5 py-3.5">
                    <span className={`badge ${STATUS_CONFIG[insp.status]?.cls ?? 'bg-gray-100 text-gray-600'}`}>
                      {STATUS_CONFIG[insp.status]?.label ?? insp.status}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-1">
                      {insp.status === 'PENDING' && (user.role === 'ADMIN' || user.role === 'INSPECTOR') && (
                        <button
                          onClick={() => {
                            setSelectedInspection(insp);
                            setCompleteData({ result: '', notes: '' });
                            setCompleteErrors({});
                            setShowCompleteModal(true);
                          }}
                          className="p-1.5 rounded-lg text-ink-subtle hover:bg-emerald-50 dark:hover:bg-emerald-900/30 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors"
                          aria-label="Mark complete"
                        >
                          <FiCheckCircle className="w-4 h-4" />
                        </button>
                      )}
                      {user.role === 'ADMIN' && (
                        <button
                          onClick={() => handleDelete(insp.id)}
                          className="p-1.5 rounded-lg text-ink-subtle hover:bg-red-50 hover:text-red-600 transition-colors"
                          aria-label="Delete"
                        >
                          <FiTrash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {inspections.length === 0 && !loading && (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <div className="w-14 h-14 rounded-full bg-surface-container flex items-center justify-center">
              <FiSearch className="w-6 h-6 text-ink-subtle" />
            </div>
            <p className="text-sm font-semibold text-ink-muted">No inspections found</p>
            <p className="text-xs text-ink-subtle">Schedule a new inspection to get started.</p>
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

      {/* Schedule Modal */}
      {showModal && (
        <Modal title={user.role === 'USER' ? 'Request Inspection' : 'Schedule Inspection'} onClose={() => setShowModal(false)}>
          <form onSubmit={handleSchedule} className="space-y-4" noValidate>
            <FormField label="Fire Extinguisher" error={scheduleErrors.extinguisherId}>
              <select
                value={formData.extinguisherId}
                onChange={(e) => {
                  setFormData({ ...formData, extinguisherId: e.target.value });
                  if (scheduleErrors.extinguisherId) setScheduleErrors((p) => ({ ...p, extinguisherId: undefined }));
                }}
                className={`input-base appearance-none ${scheduleErrors.extinguisherId ? 'border-red-500' : ''}`}
              >
                <option value="">Select extinguisher…</option>
                {extinguishers.map((ext) => (
                  <option key={ext.id} value={ext.id}>{ext.serialNumber} — {ext.location}</option>
                ))}
              </select>
            </FormField>

            {(user.role === 'ADMIN' || user.role === 'USER') && (
              <FormField label="Inspector" error={scheduleErrors.inspectorId}>
                <select
                  value={formData.inspectorId}
                  onChange={(e) => {
                    setFormData({ ...formData, inspectorId: e.target.value });
                    if (scheduleErrors.inspectorId) setScheduleErrors((p) => ({ ...p, inspectorId: undefined }));
                  }}
                  className={`input-base appearance-none ${scheduleErrors.inspectorId ? 'border-red-500' : ''}`}
                >
                  <option value="">Select inspector…</option>
                  {inspectors.map((insp) => (
                    <option key={insp.id} value={insp.id}>{insp.firstName} {insp.lastName}</option>
                  ))}
                </select>
              </FormField>
            )}

            <div className="grid grid-cols-2 gap-4">
              <FormField label="Date" error={scheduleErrors.scheduledDate}>
                <input
                  type="date"
                  min={todayMin}
                  value={formData.scheduledDate}
                  onChange={(e) => {
                    setFormData({ ...formData, scheduledDate: e.target.value });
                    if (scheduleErrors.scheduledDate) setScheduleErrors((p) => ({ ...p, scheduledDate: undefined }));
                  }}
                  className={`input-base ${scheduleErrors.scheduledDate ? 'border-red-500' : ''}`}
                />
              </FormField>
              <FormField label="Time" error={scheduleErrors.scheduledTime}>
                <input
                  type="time"
                  value={formData.scheduledTime}
                  onChange={(e) => {
                    setFormData({ ...formData, scheduledTime: e.target.value });
                    if (scheduleErrors.scheduledTime) setScheduleErrors((p) => ({ ...p, scheduledTime: undefined }));
                  }}
                  className={`input-base ${scheduleErrors.scheduledTime ? 'border-red-500' : ''}`}
                />
              </FormField>
            </div>

            <FormField label="Notes">
              <textarea value={formData.notes} onChange={(e) => setFormData({ ...formData, notes: e.target.value })} rows={3} className="input-base resize-none" />
            </FormField>

            <ModalActions onCancel={() => setShowModal(false)} submitLabel={user.role === 'USER' ? 'Submit Request' : 'Schedule'} />
          </form>
        </Modal>
      )}

      {/* Complete Modal */}
      {showCompleteModal && (
        <Modal title="Complete Inspection" onClose={() => setShowCompleteModal(false)}>
          <form onSubmit={handleComplete} className="space-y-4" noValidate>
            <FormField label="Result" error={completeErrors.result}>
              <select
                value={completeData.result}
                onChange={(e) => {
                  setCompleteData({ ...completeData, result: e.target.value });
                  if (completeErrors.result) setCompleteErrors((p) => ({ ...p, result: undefined }));
                }}
                className={`input-base appearance-none ${completeErrors.result ? 'border-red-500' : ''}`}
              >
                <option value="">Select result…</option>
                <option value="PASS">Pass</option>
                <option value="FAIL">Fail</option>
                <option value="NEEDS_MAINTENANCE">Needs Maintenance</option>
              </select>
            </FormField>
            <FormField label="Notes">
              <textarea value={completeData.notes} onChange={(e) => setCompleteData({ ...completeData, notes: e.target.value })} rows={3} className="input-base resize-none" />
            </FormField>
            <ModalActions onCancel={() => setShowCompleteModal(false)} submitLabel="Mark Complete" />
          </form>
        </Modal>
      )}
    </div>
  );
};

export default Inspections;
