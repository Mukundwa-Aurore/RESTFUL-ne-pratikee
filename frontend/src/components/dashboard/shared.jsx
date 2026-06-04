import { Link } from 'react-router-dom';
import { FiArrowRight } from 'react-icons/fi';

export const DashboardSkeleton = () => (
  <div className="space-y-6 animate-pulse">
    <div className="h-8 w-48 bg-surface-container rounded-lg" />
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className="card p-5 h-24 bg-surface-container" />
      ))}
    </div>
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="card p-5 h-64 bg-surface-container" />
      <div className="card p-5 h-64 bg-surface-container" />
    </div>
  </div>
);

export const StatCard = ({ title, value, icon: Icon, colorClass, iconBg, note, delay = 0 }) => (
  <div
    className="card p-5 flex items-start gap-4 stat-card-enter hover:shadow-card-lg transition-shadow duration-300"
    style={{ animationDelay: `${delay}ms` }}
  >
    <div className={`flex-shrink-0 w-11 h-11 rounded-xl flex items-center justify-center ${iconBg}`}>
      <Icon className={`w-5 h-5 ${colorClass}`} />
    </div>
    <div className="min-w-0">
      <p className="text-xs font-semibold text-ink-subtle uppercase tracking-wider">{title}</p>
      <p className="text-3xl font-bold text-ink mt-0.5">{value ?? 0}</p>
      {note && <p className="text-xs text-ink-subtle mt-1">{note}</p>}
    </div>
  </div>
);

export const ActivityItem = ({ primary, secondary, date, time }) => (
  <div className="flex items-center justify-between py-3 border-b border-border last:border-0 hover:bg-surface-container/50 rounded-lg px-1 transition-colors">
    <div className="min-w-0 mr-4">
      <p className="text-sm font-semibold text-ink truncate">{primary}</p>
      <p className="text-xs text-ink-subtle mt-0.5 truncate">{secondary}</p>
    </div>
    <div className="text-right flex-shrink-0">
      <p className="text-sm text-ink-muted">{date}</p>
      {time && <p className="text-xs text-ink-subtle">{time}</p>}
    </div>
  </div>
);

export const EmptyState = ({ icon: Icon, message, sub }) => (
  <div className="flex flex-col items-center justify-center py-8 gap-2">
    <div className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center">
      <Icon className="w-5 h-5 text-ink-subtle" />
    </div>
    <p className="text-sm font-medium text-ink-muted">{message}</p>
    {sub && <p className="text-xs text-ink-subtle">{sub}</p>}
  </div>
);

export const PanelHeader = ({ icon: Icon, title, linkTo, linkLabel = 'View all', iconBg = 'bg-blue-50', iconColor = 'text-blue-600' }) => (
  <div className="flex items-center justify-between mb-4">
    <div className="flex items-center gap-2.5">
      <div className={`w-8 h-8 rounded-lg ${iconBg} flex items-center justify-center`}>
        <Icon className={`w-4 h-4 ${iconColor}`} />
      </div>
      <h2 className="text-sm font-bold text-ink">{title}</h2>
    </div>
    {linkTo && (
      <Link to={linkTo} className="flex items-center gap-1 text-xs font-semibold text-primary-700 hover:text-primary-800 transition-colors">
        {linkLabel} <FiArrowRight className="w-3.5 h-3.5" />
      </Link>
    )}
  </div>
);

export const ComplianceBar = ({ rate, label = 'Overall Compliance', sublabel }) => (
  <div className="card p-5 stat-card-enter">
    <div className="flex items-center justify-between mb-3">
      <div>
        <p className="text-sm font-semibold text-ink">{label}</p>
        {sublabel && <p className="text-xs text-ink-subtle mt-0.5">{sublabel}</p>}
      </div>
      <span className={`text-2xl font-bold ${rate >= 80 ? 'text-emerald-600' : 'text-red-600'}`}>{rate}%</span>
    </div>
    <div className="w-full h-2 bg-surface-container rounded-full overflow-hidden">
      <div
        className={`h-full rounded-full transition-all duration-700 ${
          rate >= 80 ? 'bg-emerald-500' : rate >= 60 ? 'bg-amber-500' : 'bg-red-500'
        }`}
        style={{ width: `${rate}%` }}
      />
    </div>
  </div>
);
