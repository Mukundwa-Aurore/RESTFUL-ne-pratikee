import { Link } from 'react-router-dom';
import { FiActivity, FiCalendar, FiTool } from 'react-icons/fi';
import BarChartCard from '../charts/BarChartCard';
import { ActivityItem, EmptyState, PanelHeader } from './shared';

const AdminDashboard = ({ data }) => {
  const s = data?.summary || {};

  return (
    <div className="space-y-6 admin-dashboard">
      <div className="rounded-2xl bg-gradient-to-r from-indigo-700 to-violet-800 text-white p-6 shadow-card-lg">
        <h1 className="text-2xl font-bold">Admin Command Center</h1>
        <p className="text-indigo-100 text-sm mt-1">Orders, customers, inventory & compliance at a glance</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <BarChartCard title="Order Pipeline" data={data?.charts?.orders} palette="admin" />
        <BarChartCard title="Inspection Status" data={data?.charts?.inspections} palette="admin" />
        <BarChartCard title="Asset Health" data={data?.charts?.inventory} palette="admin" />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
        {[
          { label: 'Customers', value: s.totalCustomers, color: 'text-indigo-600 dark:text-indigo-400' },
          { label: 'Pending Orders', value: s.pendingOrders, color: 'text-amber-600' },
          { label: 'Approved', value: s.approvedOrders, color: 'text-emerald-600' },
          { label: 'Expiring Soon', value: s.expiringSoon, color: 'text-red-600' },
        ].map(({ label, value, color }) => (
          <div key={label} className="card p-4 dark:bg-gray-800 dark:border-gray-700">
            <p className={`text-2xl font-bold ${color}`}>{value ?? 0}</p>
            <p className="text-xs text-ink-subtle dark:text-gray-400 mt-1 uppercase tracking-wide">{label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-5 dark:bg-gray-800 dark:border-gray-700">
          <PanelHeader icon={FiCalendar} title="Upcoming Inspections" linkTo="/inspections" />
          {data?.upcomingInspections?.length > 0 ? (
            data.upcomingInspections.map((insp) => (
              <ActivityItem
                key={insp.id}
                primary={insp.extinguisher.serialNumber}
                secondary={insp.extinguisher.location}
                date={new Date(insp.scheduledDate).toLocaleDateString()}
                time={insp.scheduledTime}
              />
            ))
          ) : (
            <EmptyState icon={FiCalendar} message="No upcoming inspections" />
          )}
        </div>
        <div className="card p-5 dark:bg-gray-800 dark:border-gray-700">
          <PanelHeader icon={FiActivity} title="Recent Activity" linkTo="/activity-logs" linkLabel="Full log" iconBg="bg-violet-50 dark:bg-violet-900/30" iconColor="text-violet-600" />
          {data?.recentActivity?.map((log) => (
            <ActivityItem
              key={log.id}
              primary={log.action.replace(/_/g, ' ')}
              secondary={log.user ? `${log.user.firstName} ${log.user.lastName}` : 'System'}
              date={new Date(log.createdAt).toLocaleDateString()}
              time={new Date(log.createdAt).toLocaleTimeString()}
            />
          ))}
        </div>
      </div>

      {data?.lowStock?.length > 0 && (
        <div className="card p-5 border-l-4 border-l-amber-500 dark:bg-gray-800">
          <h3 className="text-sm font-bold text-amber-700 dark:text-amber-400 mb-3">Low Stock Alerts</h3>
          {data.lowStock.map((p) => (
            <p key={p.serialNumber} className="text-sm text-ink-muted dark:text-gray-300">
              {p.productName || p.serialNumber} — {p.stockQuantity} left
            </p>
          ))}
          <Link to="/extinguishers" className="text-xs font-semibold text-primary-700 mt-2 inline-block">Manage inventory →</Link>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
