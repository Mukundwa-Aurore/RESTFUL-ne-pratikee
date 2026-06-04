import {
  FiGrid, FiShield, FiSearch, FiTool, FiFileText,
  FiUsers, FiActivity, FiShoppingBag, FiShoppingCart, FiPackage,
} from 'react-icons/fi';
import { getDashboardPath } from '../utils/roles';

const ROLE_LABELS = {
  ADMIN: 'System Manager',
  INSPECTOR: 'Field Inspector',
  USER: 'Building User',
};

export function getRoleLabel(role) {
  return ROLE_LABELS[role] || role;
}

export function getNavItems(role) {
  const dashboardPath = getDashboardPath(role);
  const items = [
    { path: dashboardPath, label: 'Dashboard', icon: FiGrid, end: true },
  ];

  if (role === 'ADMIN') {
    items.push(
      { path: '/extinguishers', label: 'Asset Registry', icon: FiShield },
      { path: '/inspections', label: 'Inspections', icon: FiSearch },
      { path: '/maintenance', label: 'Maintenance', icon: FiTool },
      { path: '/reports', label: 'Reports', icon: FiFileText },
      { path: '/orders', label: 'Orders', icon: FiPackage },
      { path: '/users', label: 'Users', icon: FiUsers },
      { path: '/activity-logs', label: 'Activity Logs', icon: FiActivity },
    );
  } else if (role === 'INSPECTOR') {
    items.push(
      { path: '/extinguishers', label: 'Assigned Assets', icon: FiShield },
      { path: '/inspections', label: 'My Inspections', icon: FiSearch },
      { path: '/maintenance', label: 'Maintenance Log', icon: FiTool },
      { path: '/reports', label: 'Field Reports', icon: FiFileText },
    );
  } else if (role === 'USER') {
    items.push(
      { path: '/extinguishers', label: 'Equipment Status', icon: FiShield },
      { path: '/inspections', label: 'My Requests', icon: FiSearch },
      { path: '/reports', label: 'Safety Reports', icon: FiFileText },
      { path: '/shop', label: 'Shop', icon: FiShoppingBag },
      { path: '/cart', label: 'Cart', icon: FiShoppingCart },
      { path: '/orders', label: 'My Orders', icon: FiPackage },
    );
  }

  return items;
}
