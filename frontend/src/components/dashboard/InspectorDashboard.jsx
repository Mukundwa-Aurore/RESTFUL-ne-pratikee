import { Link } from 'react-router-dom';
import { FiSearch, FiFileText, FiShield, FiCalendar, FiTool } from 'react-icons/fi';
import BarChartCard from '../charts/BarChartCard';
import { ActivityItem, EmptyState, PanelHeader } from './shared';

const InspectorDashboard = ({ data }) => {
  const s = data?.summary || {};

  return (
    <div className="space-y-6 inspector-dashboard">
      <div className="rounded-2xl bg-gradient-to-r from-amber-600 to-orange-700 text-white p-6 shadow-card-lg">
        <h1 className="text-2xl font-bold">Inspector Workbench</h1>
        <p className="text-amber-100 text-sm mt-1">Complete assigned inspections and log maintenance — you do not register new assets</p>
      </div>

      <BarChartCard title="My Inspection Workload" data={data?.charts?.inspections} palette="inspector" />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link to="/inspections" className="card p-5 border-l-4 border-l-amber-500 hover:shadow-card-lg transition-all dark:bg-gray-800">
          <FiSearch className="w-8 h-8 text-amber-600 mb-2" />
          <p className="text-2xl font-bold text-ink dark:text-white">{s.pendingInspections ?? 0}</p>
          <p className="text-xs text-ink-subtle dark:text-gray-400">Assigned Pending</p>
        </Link>
        <div className="card p-5 border-l-4 border-l-emerald-500 dark:bg-gray-800">
          <FiFileText className="w-8 h-8 text-emerald-600 mb-2" />
          <p className="text-2xl font-bold text-ink dark:text-white">{s.completedInspections ?? 0}</p>
          <p className="text-xs text-ink-subtle dark:text-gray-400">Completed Reports</p>
        </div>
        <div className="card p-5 border-l-4 border-l-red-500 dark:bg-gray-800">
          <p className="text-2xl font-bold text-red-600">{s.overdueInspections ?? 0}</p>
          <p className="text-xs text-ink-subtle dark:text-gray-400">Overdue</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-5 dark:bg-gray-800 dark:border-gray-700">
          <PanelHeader icon={FiCalendar} title="Upcoming Inspections" linkTo="/inspections" iconBg="bg-amber-50 dark:bg-amber-900/30" iconColor="text-amber-600" />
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
            <EmptyState icon={FiCalendar} message="No upcoming assignments" />
          )}
        </div>
        <div className="card p-5 dark:bg-gray-800 dark:border-gray-700">
          <PanelHeader icon={FiTool} title="Recent Maintenance" linkTo="/maintenance" iconBg="bg-orange-50" iconColor="text-orange-600" />
          {data?.recentMaintenance?.map((log) => (
            <ActivityItem
              key={log.id}
              primary={log.extinguisher.serialNumber}
              secondary={log.actionTaken}
              date={new Date(log.maintenanceDate).toLocaleDateString()}
            />
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <Link to="/inspections" className="btn-primary bg-amber-600 hover:bg-amber-700 justify-center">Manage Inspections</Link>
        <Link to="/reports" className="btn-ghost justify-center dark:border-gray-600 dark:text-gray-200">Inspection Reports</Link>
        <Link to="/extinguishers" className="btn-ghost justify-center dark:border-gray-600 dark:text-gray-200">
          <FiShield className="w-4 h-4" /> Assets
        </Link>
      </div>
    </div>
  );
};

export default InspectorDashboard;
