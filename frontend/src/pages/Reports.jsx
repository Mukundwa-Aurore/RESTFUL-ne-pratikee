import { useState, useEffect } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import {
  FiFileText, FiSearch, FiTool, FiShield, FiCheckCircle,
  FiAlertTriangle, FiDownload, FiFilter,
} from 'react-icons/fi';
import { downloadBinaryExport, getBinaryExportError } from '../utils/exportDownload';

const ALL_TABS = [
  { id: 'inventory',   label: 'Inventory',   icon: FiShield, roles: ['ADMIN', 'INSPECTOR', 'USER'] },
  { id: 'inspections', label: 'Inspections', icon: FiSearch, roles: ['ADMIN', 'INSPECTOR', 'USER'] },
  { id: 'compliance',  label: 'Compliance',  icon: FiCheckCircle, roles: ['ADMIN', 'INSPECTOR', 'USER'] },
  { id: 'maintenance', label: 'Maintenance', icon: FiTool, roles: ['ADMIN', 'INSPECTOR'] },
];

const Spinner = () => (
  <div className="flex flex-col items-center justify-center h-64 gap-3">
    <div className="w-9 h-9 border-[3px] border-primary-100 border-t-primary-700 rounded-full animate-spin" />
    <p className="text-sm text-ink-subtle">Generating report…</p>
  </div>
);

/* ── Metric card ─────────────────────────────── */
const MetricCard = ({ label, value, colorClass = 'text-ink', bg = 'bg-white' }) => (
  <div className={`card ${bg} p-5 text-center`}>
    <p className={`text-3xl font-bold ${colorClass}`}>{value ?? 0}</p>
    <p className="text-xs font-semibold text-ink-subtle mt-1 uppercase tracking-wider">{label}</p>
  </div>
);

/* ── Report row ──────────────────────────────── */
const ReportRow = ({ primary, secondary, right, badge, badgeCls }) => (
  <div className="flex items-center justify-between p-3 bg-surface-low rounded-lg border border-border">
    <div className="min-w-0 mr-4">
      <p className="text-sm font-semibold text-ink truncate">{primary}</p>
      <p className="text-xs text-ink-subtle truncate">{secondary}</p>
    </div>
    <div className="text-right flex-shrink-0">
      <p className="text-sm text-ink-muted">{right}</p>
      {badge && (
        <span className={`badge mt-1 ${badgeCls}`}>{badge}</span>
      )}
    </div>
  </div>
);

/* ── Sub-reports ─────────────────────────────── */
const InventoryReport = ({ data }) => {
  if (!data) return null;
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <MetricCard label="Total Extinguishers" value={data.total} colorClass="text-primary-700" />
        <div className="card p-5">
          <p className="text-xs font-semibold text-ink-subtle uppercase tracking-wider mb-3">By Type</p>
          {data.byType?.map((item) => (
            <div key={item.type} className="flex justify-between items-center py-1.5 border-b border-border last:border-0">
              <span className="text-sm text-ink-muted">{item.type.replace('_', ' ')}</span>
              <span className="text-sm font-bold text-ink">{item._count}</span>
            </div>
          ))}
        </div>
        <div className="card p-5">
          <p className="text-xs font-semibold text-ink-subtle uppercase tracking-wider mb-3">By Status</p>
          {data.byStatus?.map((item) => (
            <div key={item.status} className="flex justify-between items-center py-1.5 border-b border-border last:border-0">
              <span className="text-sm text-ink-muted">{item.status}</span>
              <span className="text-sm font-bold text-ink">{item._count}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const InspectionReport = ({ data }) => {
  if (!data) return null;
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <MetricCard label="Pending"   value={data.pending}   colorClass="text-blue-700"    />
        <MetricCard label="Completed" value={data.completed} colorClass="text-emerald-700" />
        <MetricCard label="Overdue"   value={data.overdue}   colorClass="text-red-700"     />
      </div>
      <div className="card p-5">
        <h3 className="text-sm font-bold text-ink mb-4">Inspection List</h3>
        <div className="space-y-2">
          {data.inspections?.slice(0, 20).map((insp) => (
            <ReportRow
              key={insp.id}
              primary={insp.extinguisher.serialNumber}
              secondary={insp.extinguisher.location}
              right={new Date(insp.scheduledDate).toLocaleDateString()}
              badge={insp.status}
              badgeCls={
                insp.status === 'COMPLETED' ? 'bg-emerald-100 text-emerald-700' :
                insp.status === 'PENDING'   ? 'bg-blue-100 text-blue-700' :
                                              'bg-red-100 text-red-700'
              }
            />
          ))}
        </div>
      </div>
    </div>
  );
};

const ComplianceReport = ({ data }) => {
  if (!data) return null;
  const rate = data.complianceRate ?? 0;
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <MetricCard label="Compliance Rate" value={`${rate}%`} colorClass={rate >= 80 ? 'text-emerald-700' : 'text-red-700'} />
        <MetricCard label="Compliant"     value={data.compliant}    colorClass="text-emerald-700" />
        <MetricCard label="Non-Compliant" value={data.nonCompliant} colorClass="text-red-700" />
      </div>

      {/* Compliance bar */}
      <div className="card p-5">
        <div className="flex justify-between text-sm mb-2">
          <span className="font-semibold text-ink">Overall Compliance</span>
          <span className={`font-bold ${rate >= 80 ? 'text-emerald-600' : 'text-red-600'}`}>{rate}%</span>
        </div>
        <div className="w-full h-2.5 bg-surface-container rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-700 ${rate >= 80 ? 'bg-emerald-500' : rate >= 60 ? 'bg-amber-500' : 'bg-red-500'}`}
            style={{ width: `${rate}%` }}
          />
        </div>
      </div>

      {data.expired?.length > 0 && (
        <div className="card p-5">
          <h3 className="text-sm font-bold text-red-700 mb-3 flex items-center gap-2">
            <FiAlertTriangle className="w-4 h-4" /> Expired Extinguishers
          </h3>
          <div className="space-y-2">
            {data.expired.map((ext) => (
              <ReportRow
                key={ext.id}
                primary={ext.serialNumber}
                secondary={ext.location}
                right={`Expired ${new Date(ext.expiryDate).toLocaleDateString()}`}
                badge="Expired"
                badgeCls="bg-red-100 text-red-700"
              />
            ))}
          </div>
        </div>
      )}

      {data.upcomingExpirations?.length > 0 && (
        <div className="card p-5">
          <h3 className="text-sm font-bold text-amber-700 mb-3">Expiring Soon (30 days)</h3>
          <div className="space-y-2">
            {data.upcomingExpirations.map((ext) => (
              <ReportRow
                key={ext.id}
                primary={ext.serialNumber}
                secondary={ext.location}
                right={`Expires ${new Date(ext.expiryDate).toLocaleDateString()}`}
                badge="Soon"
                badgeCls="bg-amber-100 text-amber-700"
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const MaintenanceReport = ({ data }) => {
  if (!data) return null;
  return (
    <div className="space-y-5">
      <MetricCard label="Total Maintenance Activities" value={data.total} colorClass="text-primary-700" />
      <div className="card p-5">
        <h3 className="text-sm font-bold text-ink mb-4">Recent Activities</h3>
        <div className="space-y-2">
          {data.recentActivities?.map((log) => (
            <ReportRow
              key={log.id}
              primary={log.extinguisher.serialNumber}
              secondary={log.actionTaken}
              right={`${new Date(log.maintenanceDate).toLocaleDateString()} · ${log.performedBy.firstName} ${log.performedBy.lastName}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

/* ── Reports page ────────────────────────────── */
const Reports = () => {
  const { user }           = useAuth();
  const [activeTab, setActiveTab] = useState('inventory');
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading]     = useState(true);
  const [period, setPeriod]       = useState('');

  useEffect(() => { fetchReport(); }, [activeTab, period]);

  const fetchReport = async () => {
    setLoading(true);
    try {
      let url = `/reports/${activeTab}`;
      if (activeTab === 'inventory' && period) url += `?period=${period}`;
      const res = await api.get(url);
      setReportData(res.data.data);
    } catch {
      toast.error('Failed to load report');
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async (format) => {
    const id = toast.loading(`Generating ${format.toUpperCase()}…`);
    try {
      await downloadBinaryExport(api, { format, reportType: activeTab });
      toast.success(format === 'pdf' ? 'PDF exported successfully' : 'CSV exported successfully', { id });
    } catch (err) {
      const message = err.message || (await getBinaryExportError(err));
      toast.error(message, { id });
    }
  };

  const tabs = ALL_TABS.filter((t) => t.roles.includes(user?.role));
  const canExport = user?.role === 'ADMIN' || user?.role === 'INSPECTOR' || user?.role === 'USER';

  useEffect(() => {
    if (!tabs.find((t) => t.id === activeTab) && tabs.length > 0) {
      setActiveTab(tabs[0].id);
    }
  }, [user?.role]);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-ink">
            {user?.role === 'USER' ? 'Safety Reports' : user?.role === 'INSPECTOR' ? 'Field Reports' : 'Reports & Analytics'}
          </h1>
          <p className="text-sm text-ink-muted mt-0.5">
            {user?.role === 'USER'
              ? 'View compliance and equipment status (limited export).'
              : 'Audit-ready documentation and safety insights.'}
          </p>
        </div>
        {canExport && (
          <div className="flex gap-2">
            <button onClick={() => handleExport('csv')} className="btn-ghost text-sm">
              <FiDownload className="w-4 h-4" /> CSV
            </button>
            <button onClick={() => handleExport('pdf')} className="btn-primary text-sm">
              <FiFileText className="w-4 h-4" /> Export PDF
            </button>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-surface-container dark:bg-gray-800 p-1 rounded-xl w-fit flex-wrap">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
              activeTab === id
                ? 'bg-white dark:bg-gray-700 text-primary-700 dark:text-primary-300 shadow-card'
                : 'text-ink-muted dark:text-gray-400 hover:text-ink dark:hover:text-gray-200'
            }`}
          >
            <Icon className="w-4 h-4" />
            <span className="hidden sm:inline">{label}</span>
          </button>
        ))}
      </div>

      {/* Period filter for inventory */}
      {activeTab === 'inventory' && (
        <div className="flex items-center gap-3">
          <div className="relative">
            <FiFilter className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-subtle w-4 h-4 pointer-events-none" />
            <select
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              className="input-base pl-9 w-48 appearance-none"
            >
              <option value="">All Time</option>
              <option value="daily">Daily</option>
              <option value="monthly">Monthly</option>
              <option value="yearly">Yearly</option>
            </select>
          </div>
        </div>
      )}

      {/* Report content */}
      {loading ? (
        <Spinner />
      ) : (
        <div>
          {activeTab === 'inventory'   && <InventoryReport   data={reportData} />}
          {activeTab === 'inspections' && <InspectionReport  data={reportData} />}
          {activeTab === 'compliance'  && <ComplianceReport  data={reportData} />}
          {activeTab === 'maintenance' && <MaintenanceReport data={reportData} />}
        </div>
      )}
    </div>
  );
};

export default Reports;
