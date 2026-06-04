import { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiLogOut, FiMenu, FiX, FiSun, FiMoon } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { useTheme } from '../context/ThemeContext';
import { getNavItems, getRoleLabel } from '../config/roleNav';
import NotificationsPanel from './NotificationsPanel';

const Layout = () => {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    toast.success('Logout successful');
    navigate('/login');
  };

  const visibleNav = getNavItems(user?.role);
  const initials = `${user?.firstName?.[0] ?? ''}${user?.lastName?.[0] ?? ''}`.toUpperCase();

  return (
    <div className="min-h-screen flex bg-surface dark:bg-gray-950 transition-colors duration-300">
      <aside
        className={`
          fixed inset-y-0 left-0 z-50 w-64 flex flex-col
          bg-white dark:bg-gray-900 border-r border-border dark:border-gray-800
          transition-transform duration-200 ease-out
          lg:translate-x-0 lg:static lg:inset-auto
          ${sidebarOpen ? 'translate-x-0 shadow-card-lg' : '-translate-x-full'}
        `}
      >
        <div className="h-16 flex items-center justify-between px-5 border-b border-border dark:border-gray-800 flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-primary-700 rounded-lg flex items-center justify-center text-white text-xs font-bold">
              TZW
            </div>
            <span className="text-base font-bold text-ink dark:text-gray-100 tracking-tight">TZW LTD</span>
          </div>
          <button
            className="lg:hidden p-1.5 rounded-lg text-ink-muted dark:text-gray-400 hover:bg-surface-container dark:hover:bg-gray-800 transition-colors"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <FiX className="w-4 h-4" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-0.5">
          <p className="px-3 pb-2 text-xs font-semibold text-ink-subtle dark:text-gray-500 uppercase tracking-widest">
            {getRoleLabel(user?.role)}
          </p>
          {visibleNav.map(({ path, label, icon: Icon, end }) => (
            <NavLink
              key={path}
              to={path}
              end={end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ${
                  isActive
                    ? 'bg-primary-50 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300 font-semibold'
                    : 'text-ink-muted dark:text-gray-400 hover:bg-surface-container dark:hover:bg-gray-800 hover:text-ink dark:hover:text-gray-100'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span className={`p-1.5 rounded-md transition-colors ${
                    isActive
                      ? 'bg-primary-100 dark:bg-primary-800/60 text-primary-700 dark:text-primary-300'
                      : 'text-ink-subtle dark:text-gray-500'
                  }`}>
                    <Icon className="w-4 h-4" />
                  </span>
                  {label}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="flex-shrink-0 p-3 border-t border-border dark:border-gray-800">
          <NavLink
            to="/profile"
            onClick={() => setSidebarOpen(false)}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-surface-container dark:hover:bg-gray-800 transition-colors group"
          >
            <div className="w-8 h-8 rounded-full bg-primary-700 flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
              {initials}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-ink dark:text-gray-100 truncate">
                {user?.firstName} {user?.lastName}
              </p>
              <p className="text-xs text-ink-subtle dark:text-gray-500">{getRoleLabel(user?.role)}</p>
            </div>
          </NavLink>
          <button
            onClick={handleLogout}
            className="w-full mt-1 flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-danger-500 dark:text-red-400 hover:bg-danger-50 dark:hover:bg-red-950/40 transition-colors"
          >
            <FiLogOut className="w-4 h-4 ml-0.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-[2px] z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <div className="flex-1 flex flex-col min-h-screen min-w-0">
        <header className="h-16 bg-white dark:bg-gray-900 border-b border-border dark:border-gray-800 flex items-center justify-between px-6 flex-shrink-0 z-30 transition-colors">
          <button
            className="lg:hidden p-1.5 rounded-lg text-ink-muted dark:text-gray-400 hover:bg-surface-container dark:hover:bg-gray-800 transition-colors"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open sidebar"
          >
            <FiMenu className="w-5 h-5" />
          </button>
          <div className="hidden lg:block" />
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              className="p-2 rounded-lg text-ink-muted dark:text-gray-400 hover:bg-surface-container dark:hover:bg-gray-800 transition-colors"
              aria-label="Toggle theme"
            >
              {isDark ? <FiSun className="w-5 h-5" /> : <FiMoon className="w-5 h-5" />}
            </button>
            <NotificationsPanel />
            <NavLink
              to="/profile"
              className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-lg hover:bg-surface-container dark:hover:bg-gray-800 transition-colors"
            >
              <div className="w-7 h-7 rounded-full bg-primary-700 flex items-center justify-center text-xs font-bold text-white">
                {initials}
              </div>
              <span className="hidden sm:block text-sm font-medium text-ink-muted dark:text-gray-300">
                {user?.firstName}
              </span>
            </NavLink>
          </div>
        </header>

        <main className="flex-1 p-6 overflow-auto page-enter text-ink dark:text-gray-100">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
