import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';
import toast from 'react-hot-toast';
import { FiArrowLeft, FiShield, FiSearch, FiTool, FiMapPin, FiCalendar } from 'react-icons/fi';

const STATUS_CONFIG = {
  ACTIVE:         { label: 'Active',         cls: 'bg-emerald-100 text-emerald-800' },
  EXPIRED:        { label: 'Expired',        cls: 'bg-red-100 text-red-800' },
  MAINTENANCE:    { label: 'Maintenance',    cls: 'bg-amber-100 text-amber-800' },
  DECOMMISSIONED: { label: 'Decommissioned', cls: 'bg-gray-100 text-gray-600' },
};

const INSP_STATUS = {
  COMPLETED: 'bg-emerald-100 text-emerald-800',
  PENDING:   'bg-blue-100 text-blue-800',
  OVERDUE:   'bg-red-100 text-red-800',
  CANCELLED: 'bg-gray-100 text-gray-600',
};

const Spinner = () => (
  <div className="flex flex-col items-center justify-center h-64 gap-3">
    <div className="w-9 h-9 border-[3px] border-primary-100 border-t-primary-700 rounded-full animate-spin" />
    <p className="text-sm text-ink-subtle">Loading details…</p>
  </div>
);

const ExtinguisherDetail = () => {
  const { id } = useParams();
  const [extinguisher, setExtinguisher] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchDetail(); }, [id]);

  const fetchDetail = async () => {
    try {
      const res = await api.get(`/extinguishers/${id}`);
      setExtinguisher(res.data.data);
    } catch {
      toast.error('Failed to load extinguisher details');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Spinner />;

  if (!extinguisher) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-3">
        <FiShield className="w-10 h-10 text-ink-subtle" />
        <p className="text-sm font-medium text-ink-muted">Extinguisher not found</p>
        <Link to="/extinguishers" className="btn-ghost text-sm">Go back</Link>
      </div>
    );
  }

  const statusCfg = STATUS_CONFIG[extinguisher.status] ?? { label: extinguisher.status, cls: 'bg-gray-100 text-gray-600' };

  return (
    <div className="space-y-5">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2">
        <Link
          to="/extinguishers"
          className="flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-primary-700 transition-colors"
        >
          <FiArrowLeft className="w-4 h-4" /> Extinguishers
        </Link>
        <span className="text-ink-subtle">/</span>
        <span className="text-sm font-semibold text-ink">{extinguisher.serialNumber}</span>
      </div>

      {/* Hero card */}
      <div className="card p-5 flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="w-14 h-14 rounded-2xl bg-primary-50 flex items-center justify-center flex-shrink-0">
          <FiShield className="w-7 h-7 text-primary-700" />
        </div>
        <div className="flex-1 min-w-0">
          <h1 className="text-xl font-bold text-ink">{extinguisher.serialNumber}</h1>
          <div className="flex flex-wrap items-center gap-3 mt-1.5">
            <span className="flex items-center gap-1 text-xs text-ink-muted">
              <FiMapPin className="w-3.5 h-3.5" />{extinguisher.location}
            </span>
            {extinguisher.building && (
              <span className="text-xs text-ink-subtle">
                {extinguisher.building}{extinguisher.floor ? ` · Floor ${extinguisher.floor}` : ''}
              </span>
            )}
          </div>
        </div>
        <span className={`badge self-start sm:self-auto ${statusCfg.cls}`}>{statusCfg.label}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Details */}
        <div className="card p-5">
          <h2 className="text-sm font-bold text-ink mb-4 flex items-center gap-2">
            <FiShield className="w-4 h-4 text-primary-700" /> Asset Details
          </h2>
          <dl className="space-y-0">
            {[
              { label: 'Serial Number',     value: extinguisher.serialNumber },
              { label: 'Type',              value: extinguisher.type.replace('_', ' ') },
              { label: 'Size',              value: extinguisher.size.replace('LB_', '').replace('_', '.') + ' lb' },
              { label: 'Building',          value: extinguisher.building || 'N/A' },
              { label: 'Floor',             value: extinguisher.floor || 'N/A' },
              { label: 'Installation Date', value: new Date(extinguisher.installationDate).toLocaleDateString() },
              { label: 'Expiry Date',       value: new Date(extinguisher.expiryDate).toLocaleDateString() },
            ].map(({ label, value }) => (
              <div key={label} className="flex justify-between py-2.5 border-b border-border last:border-0">
                <dt className="text-xs font-semibold text-ink-subtle">{label}</dt>
                <dd className="text-sm font-medium text-ink text-right">{value}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Inspections */}
        <div className="card p-5">
          <h2 className="text-sm font-bold text-ink mb-4 flex items-center gap-2">
            <FiSearch className="w-4 h-4 text-blue-600" /> Recent Inspections
          </h2>
          {extinguisher.inspections?.length > 0 ? (
            <div className="space-y-2">
              {extinguisher.inspections.map((insp) => (
                <div key={insp.id} className="p-3 bg-surface-low rounded-lg border border-border">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-semibold text-ink flex items-center gap-1.5">
                      <FiCalendar className="w-3.5 h-3.5 text-ink-subtle" />
                      {new Date(insp.scheduledDate).toLocaleDateString()}
                    </span>
                    <span className={`badge ${INSP_STATUS[insp.status] ?? 'bg-gray-100 text-gray-600'}`}>
                      {insp.status}
                    </span>
                  </div>
                  <p className="text-xs text-ink-subtle">
                    Inspector: {insp.inspector.firstName} {insp.inspector.lastName}
                  </p>
                  {insp.result && (
                    <p className="text-xs text-ink-muted mt-1">Result: {insp.result}</p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <EmptyPanel icon={FiSearch} label="No inspections recorded" />
          )}
        </div>

        {/* Maintenance */}
        <div className="card p-5">
          <h2 className="text-sm font-bold text-ink mb-4 flex items-center gap-2">
            <FiTool className="w-4 h-4 text-amber-600" /> Maintenance History
          </h2>
          {extinguisher.maintenanceLogs?.length > 0 ? (
            <div className="space-y-2">
              {extinguisher.maintenanceLogs.map((log) => (
                <div key={log.id} className="p-3 bg-surface-low rounded-lg border border-border">
                  <p className="text-sm font-semibold text-ink">{log.actionTaken}</p>
                  <p className="text-xs text-ink-subtle mt-1">
                    {new Date(log.maintenanceDate).toLocaleDateString()} · {log.performedBy.firstName} {log.performedBy.lastName}
                  </p>
                  {log.issuesIdentified && (
                    <p className="text-xs text-red-600 mt-1 flex items-center gap-1">
                      ⚠ {log.issuesIdentified}
                    </p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <EmptyPanel icon={FiTool} label="No maintenance history" />
          )}
        </div>
      </div>
    </div>
  );
};

const EmptyPanel = ({ icon: Icon, label }) => (
  <div className="flex flex-col items-center justify-center py-10 gap-2">
    <div className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center">
      <Icon className="w-5 h-5 text-ink-subtle" />
    </div>
    <p className="text-xs font-medium text-ink-subtle">{label}</p>
  </div>
);

export default ExtinguisherDetail;
