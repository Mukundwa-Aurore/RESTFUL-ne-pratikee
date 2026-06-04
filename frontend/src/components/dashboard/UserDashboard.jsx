import { Link } from 'react-router-dom';
import { FiShoppingBag, FiPackage, FiBell, FiAlertTriangle } from 'react-icons/fi';
import BarChartCard from '../charts/BarChartCard';
import { ActivityItem, EmptyState, PanelHeader } from './shared';

const STATUS_BADGE = {
  PENDING: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300',
  APPROVED: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300',
  REJECTED: 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300',
  DELIVERED: 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300',
};

const UserDashboard = ({ data }) => {
  const s = data?.summary || {};

  return (
    <div className="space-y-6 customer-dashboard">
      <div className="rounded-2xl bg-gradient-to-r from-teal-600 to-emerald-700 text-white p-6 shadow-card-lg">
        <h1 className="text-2xl font-bold">Building User Dashboard</h1>
        <p className="text-teal-100 text-sm mt-1">View equipment status, request inspections, and report safety issues</p>
        <div className="flex gap-3 mt-4">
          <Link to="/shop" className="bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg text-sm font-semibold transition-colors">
            Browse Shop
          </Link>
          <Link to="/inspections" className="bg-white text-teal-800 px-4 py-2 rounded-lg text-sm font-semibold hover:bg-teal-50 transition-colors">
            Request Inspection
          </Link>
          <Link to="/orders" className="bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg text-sm font-semibold transition-colors">
            My Orders
          </Link>
        </div>
      </div>

      <BarChartCard title="My Order Status" data={data?.charts?.orders} palette="customer" />

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'My Extinguishers', value: s.myExtinguishers, icon: FiPackage },
          { label: 'Pending Orders', value: s.pendingOrders, icon: FiShoppingBag },
          { label: 'Approved', value: s.approvedOrders, icon: FiPackage },
          { label: 'Delivered', value: s.deliveredOrders, icon: FiPackage },
        ].map(({ label, value, icon: Icon }) => (
          <div key={label} className="card p-4 text-center dark:bg-gray-800 dark:border-gray-700 border-t-4 border-t-teal-500">
            <Icon className="w-5 h-5 text-teal-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-ink dark:text-white">{value ?? 0}</p>
            <p className="text-xs text-ink-subtle dark:text-gray-400 mt-1">{label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-5 dark:bg-gray-800 dark:border-gray-700">
          <PanelHeader icon={FiShoppingBag} title="Recent Orders" linkTo="/orders" iconBg="bg-teal-50 dark:bg-teal-900/30" iconColor="text-teal-600" />
          {data?.myOrders?.length > 0 ? (
            data.myOrders.map((order) => (
              <div key={order.id} className="flex justify-between items-center py-3 border-b border-border dark:border-gray-700 last:border-0">
                <div>
                  <p className="text-sm font-semibold text-ink dark:text-gray-100">#{order.orderNumber}</p>
                  <p className="text-xs text-ink-subtle">${order.totalAmount?.toFixed(2)}</p>
                </div>
                <span className={`badge ${STATUS_BADGE[order.status]}`}>{order.status}</span>
              </div>
            ))
          ) : (
            <EmptyState icon={FiShoppingBag} message="No orders yet" sub="Visit the shop to place your first order." />
          )}
        </div>

        <div className="card p-5 dark:bg-gray-800 dark:border-gray-700">
          <PanelHeader icon={FiBell} title="Notifications" iconBg="bg-emerald-50 dark:bg-emerald-900/30" iconColor="text-emerald-600" />
          {data?.myNotifications?.length > 0 ? (
            data.myNotifications.map((n) => (
              <ActivityItem
                key={n.id}
                primary={n.title}
                secondary={n.message}
                date={new Date(n.createdAt).toLocaleDateString()}
              />
            ))
          ) : (
            <EmptyState icon={FiBell} message="No notifications" />
          )}
        </div>
      </div>

      {s.pendingOrders > 0 && (
        <div className="card p-4 flex items-center gap-3 border-l-4 border-l-amber-500 dark:bg-gray-800">
          <FiAlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0" />
          <p className="text-sm text-ink-muted dark:text-gray-300">
            You have {s.pendingOrders} order(s) awaiting admin approval. Check notifications for updates.
          </p>
        </div>
      )}
    </div>
  );
};

export default UserDashboard;
