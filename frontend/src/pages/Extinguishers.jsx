import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { FiShield, FiSearch, FiFilter, FiPlus, FiEdit2, FiTrash2 } from 'react-icons/fi';
import FieldError from '../components/FieldError';
import Pagination from '../components/Pagination';
import { buildListParams, DEFAULT_PAGE_SIZE, normalizePagination } from '../utils/pagination';
import {
  validateExtinguisherForm,
  todayDateString,
  firstError,
} from '../utils/validation';

/* ── Status configuration ────────────────────── */
const STATUS_CONFIG = {
  ACTIVE:          { label: 'Active',          cls: 'bg-emerald-100 text-emerald-800' },
  EXPIRED:         { label: 'Expired',         cls: 'bg-red-100 text-red-800' },
  MAINTENANCE:     { label: 'Maintenance',     cls: 'bg-amber-100 text-amber-800' },
  DECOMMISSIONED:  { label: 'Decommissioned',  cls: 'bg-gray-100 text-gray-600' },
};

const DEFAULT_FORM = {
  serialNumber: '', location: '', type: 'DRY_CHEMICAL', size: 'LB_5',
  installationDate: '', expiryDate: '', status: 'ACTIVE', building: '', floor: '', description: '',
};

const Spinner = () => (
  <div className="flex flex-col items-center justify-center h-64 gap-3">
    <div className="w-9 h-9 border-[3px] border-primary-100 border-t-primary-700 rounded-full animate-spin" />
    <p className="text-sm text-ink-subtle">Loading extinguishers…</p>
  </div>
);

const Extinguishers = () => {
  const { user } = useAuth();
  const [extinguishers, setExtinguishers] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem]  = useState(null);
  const [filters, setFilters]    = useState({ status: '', type: '', search: '' });
  const [pagination, setPagination] = useState({
    page: 1,
    pages: 1,
    total: 0,
    limit: DEFAULT_PAGE_SIZE,
  });
  const [formData, setFormData]  = useState(DEFAULT_FORM);
  const [formErrors, setFormErrors] = useState({});
  const todayMax = todayDateString();

  useEffect(() => { fetchExtinguishers(); }, [filters, pagination.page]);

  const fetchExtinguishers = async () => {
    try {
      const qs = buildListParams({
        page: pagination.page,
        limit: pagination.limit,
        status: filters.status,
        type: filters.type,
        search: filters.search,
      });
      const res = await api.get(`/extinguishers?${qs}`);
      setExtinguishers(res.data.data);
      setPagination((p) => ({ ...p, ...normalizePagination(res.data.pagination, p) }));
    } catch {
      toast.error('Failed to load extinguishers');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const check = validateExtinguisherForm(formData);
    setFormErrors(check.errors);
    if (!check.valid) {
      toast.error(firstError(check.errors));
      return;
    }
    try {
      if (editItem) {
        await api.put(`/extinguishers/${editItem.id}`, formData);
        toast.success('Fire extinguisher updated successfully');
      } else {
        await api.post('/extinguishers', formData);
        toast.success('New fire extinguisher registered successfully');
      }
      setShowModal(false);
      setEditItem(null);
      setFormData(DEFAULT_FORM);
      setFormErrors({});
      fetchExtinguishers();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Operation failed');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this extinguisher?')) return;
    try {
      await api.delete(`/extinguishers/${id}`);
      toast.success('Extinguisher deleted');
      fetchExtinguishers();
    } catch {
      toast.error('Failed to delete extinguisher');
    }
  };

  const openEdit = (item) => {
    setEditItem(item);
    setFormData({
      serialNumber:    item.serialNumber,
      location:        item.location,
      type:            item.type,
      size:            item.size,
      installationDate: item.installationDate.split('T')[0],
      expiryDate:       item.expiryDate.split('T')[0],
      status:          item.status,
      building:        item.building || '',
      floor:           item.floor    || '',
      description:     item.description || '',
    });
    setFormErrors({});
    setShowModal(true);
  };

  const clearFieldError = (field) => {
    if (formErrors[field]) setFormErrors((p) => ({ ...p, [field]: undefined }));
  };

  const canEdit = user?.role === 'ADMIN';
  const pageTitle = user?.role === 'ADMIN' ? 'Asset Registry' : user?.role === 'INSPECTOR' ? 'Assigned Assets' : 'Equipment Status';
  const pageDesc = user?.role === 'ADMIN'
    ? 'Register and manage company fire extinguisher assets.'
    : user?.role === 'INSPECTOR'
      ? 'View assets and complete assigned field work.'
      : 'View extinguisher status and report issues.';

  if (loading && extinguishers.length === 0) return <Spinner />;

  return (
    <div className="space-y-5">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-ink">{pageTitle}</h1>
          <p className="text-sm text-ink-muted mt-0.5">{pageDesc}</p>
        </div>
        {canEdit && (
          <button
            onClick={() => {
              setFormData(DEFAULT_FORM);
              setEditItem(null);
              setFormErrors({});
              setShowModal(true);
            }}
            className="btn-primary"
          >
            <FiPlus className="w-4 h-4" /> Add Extinguisher
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="card p-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-subtle w-4 h-4 pointer-events-none" />
            <input
              type="text"
              placeholder="Search serial, location…"
              value={filters.search}
              onChange={(e) => { setFilters({ ...filters, search: e.target.value }); setPagination((p) => ({ ...p, page: 1 })); }}
              className="input-base pl-9"
            />
          </div>
          <div className="relative">
            <FiFilter className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-subtle w-4 h-4 pointer-events-none" />
            <select
              value={filters.status}
              onChange={(e) => { setFilters({ ...filters, status: e.target.value }); setPagination((p) => ({ ...p, page: 1 })); }}
              className="input-base pl-9 appearance-none"
            >
              <option value="">All Statuses</option>
              <option value="ACTIVE">Active</option>
              <option value="EXPIRED">Expired</option>
              <option value="MAINTENANCE">Maintenance</option>
              <option value="DECOMMISSIONED">Decommissioned</option>
            </select>
          </div>
          <select
            value={filters.type}
            onChange={(e) => { setFilters({ ...filters, type: e.target.value }); setPagination((p) => ({ ...p, page: 1 })); }}
            className="input-base appearance-none"
          >
            <option value="">All Types</option>
            <option value="WATER">Water</option>
            <option value="CO2">CO2</option>
            <option value="FOAM">Foam</option>
            <option value="DRY_CHEMICAL">Dry Chemical</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-surface-low border-b border-border">
                {['Serial Number', 'Location', 'Type', 'Size', 'Status', 'Expiry', 'Actions'].map((h) => (
                  <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-ink-subtle uppercase tracking-wider">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {extinguishers.map((ext) => (
                <tr key={ext.id} className="hover:bg-surface-low transition-colors">
                  <td className="px-5 py-3.5">
                    <Link
                      to={`/extinguishers/${ext.id}`}
                      className="flex items-center gap-2 text-sm font-semibold text-primary-700 hover:text-primary-800 transition-colors"
                    >
                      <FiShield className="w-3.5 h-3.5 flex-shrink-0" />
                      {ext.serialNumber}
                    </Link>
                  </td>
                  <td className="px-5 py-3.5">
                    <p className="text-sm text-ink">{ext.location}</p>
                    {ext.building && <p className="text-xs text-ink-subtle">{ext.building}{ext.floor ? ` · Floor ${ext.floor}` : ''}</p>}
                  </td>
                  <td className="px-5 py-3.5 text-sm text-ink-muted">{ext.type.replace('_', ' ')}</td>
                  <td className="px-5 py-3.5 text-sm text-ink-muted">
                    {ext.size.replace('LB_', '').replace('_', '.') + ' lb'}
                  </td>
                  <td className="px-5 py-3.5">
                    <span className={`badge ${STATUS_CONFIG[ext.status]?.cls ?? 'bg-gray-100 text-gray-600'}`}>
                      {STATUS_CONFIG[ext.status]?.label ?? ext.status}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-sm text-ink-muted">
                    {new Date(ext.expiryDate).toLocaleDateString()}
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-1">
                      {canEdit && (
                        <button
                          onClick={() => openEdit(ext)}
                          className="p-1.5 rounded-lg text-ink-subtle hover:bg-primary-50 hover:text-primary-700 transition-colors"
                          aria-label="Edit"
                        >
                          <FiEdit2 className="w-4 h-4" />
                        </button>
                      )}
                      {user?.role === 'ADMIN' && (
                        <button
                          onClick={() => handleDelete(ext.id)}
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

        {extinguishers.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <div className="w-14 h-14 rounded-full bg-surface-container flex items-center justify-center">
              <FiShield className="w-6 h-6 text-ink-subtle" />
            </div>
            <p className="text-sm font-semibold text-ink-muted">No extinguishers found</p>
            <p className="text-xs text-ink-subtle">Try adjusting your filters or add a new asset.</p>
          </div>
        )}
      </div>

      <Pagination
        page={pagination.page}
        pages={pagination.pages}
        total={pagination.total}
        limit={pagination.limit}
        onPageChange={(page) => setPagination((p) => ({ ...p, page }))}
      />

      {/* Modal */}
      {showModal && (
        <Modal
          title={editItem ? 'Edit Extinguisher' : 'Register New Extinguisher'}
          onClose={() => { setShowModal(false); setEditItem(null); }}
        >
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div className="grid grid-cols-2 gap-4">
              <FormField label="Serial Number" error={formErrors.serialNumber}>
                <input
                  type="text"
                  value={formData.serialNumber}
                  onChange={(e) => {
                    setFormData({ ...formData, serialNumber: e.target.value });
                    clearFieldError('serialNumber');
                  }}
                  className={`input-base ${formErrors.serialNumber ? 'border-red-500' : ''}`}
                />
              </FormField>
              <FormField label="Location" error={formErrors.location}>
                <input
                  type="text"
                  value={formData.location}
                  onChange={(e) => {
                    setFormData({ ...formData, location: e.target.value });
                    clearFieldError('location');
                  }}
                  className={`input-base ${formErrors.location ? 'border-red-500' : ''}`}
                />
              </FormField>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <FormField label="Type">
                <select value={formData.type} onChange={(e) => setFormData({ ...formData, type: e.target.value })} className="input-base appearance-none">
                  <option value="WATER">Water</option>
                  <option value="CO2">CO2</option>
                  <option value="FOAM">Foam</option>
                  <option value="DRY_CHEMICAL">Dry Chemical</option>
                </select>
              </FormField>
              <FormField label="Size">
                <select value={formData.size} onChange={(e) => setFormData({ ...formData, size: e.target.value })} className="input-base appearance-none">
                  <option value="LB_2_5">2.5 lb</option>
                  <option value="LB_5">5 lb</option>
                  <option value="LB_9">9 lb</option>
                  <option value="LB_12">12 lb</option>
                </select>
              </FormField>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <FormField label="Installation Date" error={formErrors.installationDate}>
                <input
                  type="date"
                  max={todayMax}
                  value={formData.installationDate}
                  onChange={(e) => {
                    setFormData({ ...formData, installationDate: e.target.value });
                    clearFieldError('installationDate');
                    clearFieldError('expiryDate');
                  }}
                  className={`input-base ${formErrors.installationDate ? 'border-red-500' : ''}`}
                />
              </FormField>
              <FormField label="Expiry Date" error={formErrors.expiryDate}>
                <input
                  type="date"
                  min={formData.installationDate || undefined}
                  value={formData.expiryDate}
                  onChange={(e) => {
                    setFormData({ ...formData, expiryDate: e.target.value });
                    clearFieldError('expiryDate');
                  }}
                  className={`input-base ${formErrors.expiryDate ? 'border-red-500' : ''}`}
                />
              </FormField>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <FormField label="Building">
                <input type="text" value={formData.building} onChange={(e) => setFormData({ ...formData, building: e.target.value })} className="input-base" />
              </FormField>
              <FormField label="Floor">
                <input type="text" value={formData.floor} onChange={(e) => setFormData({ ...formData, floor: e.target.value })} className="input-base" />
              </FormField>
            </div>
            <FormField label="Status">
              <select value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })} className="input-base appearance-none">
                <option value="ACTIVE">Active</option>
                <option value="EXPIRED">Expired</option>
                <option value="MAINTENANCE">Maintenance</option>
                <option value="DECOMMISSIONED">Decommissioned</option>
              </select>
            </FormField>
            <ModalActions onCancel={() => { setShowModal(false); setEditItem(null); }} submitLabel={editItem ? 'Update' : 'Register'} />
          </form>
        </Modal>
      )}
    </div>
  );
};

/* ── Shared modal primitives ─────────────────── */
export const Modal = ({ title, onClose, children }) => (
  <div className="fixed inset-0 bg-black/50 backdrop-blur-[2px] flex items-center justify-center z-50 p-4">
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-card-lg w-full max-w-lg max-h-[90vh] overflow-y-auto border border-border dark:border-gray-700">
      <div className="flex items-center justify-between px-6 py-4 border-b border-border dark:border-gray-700">
        <h2 className="text-base font-bold text-ink">{title}</h2>
        <button onClick={onClose} className="p-1.5 rounded-lg text-ink-subtle hover:bg-surface-container dark:hover:bg-gray-700 transition-colors">✕</button>
      </div>
      <div className="p-6">{children}</div>
    </div>
  </div>
);

export const FormField = ({ label, children, error }) => (
  <div>
    <label className="block text-sm font-semibold text-ink dark:text-gray-200 mb-1.5">{label}</label>
    {children}
    {error ? <FieldError message={error} /> : null}
  </div>
);

export const ModalActions = ({ onCancel, submitLabel = 'Save', loading }) => (
  <div className="flex justify-end gap-3 pt-2">
    <button type="button" onClick={onCancel} className="btn-ghost">Cancel</button>
    <button type="submit" disabled={loading} className="btn-primary">
      {loading && <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
      {submitLabel}
    </button>
  </div>
);

export default Extinguishers;
