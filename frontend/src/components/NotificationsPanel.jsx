import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import toast from 'react-hot-toast';
import { FiBell, FiX, FiCheck } from 'react-icons/fi';
import { useRealtime } from '../hooks/useRealtime';

const NotificationsPanel = () => {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const buttonRef = useRef(null);
  const navigate = useNavigate();

  const fetchNotifications = useCallback(async () => {
    try {
      const res = await api.get('/notifications');
      setNotifications(res.data.data.notifications);
      setUnreadCount(res.data.data.unreadCount);
    } catch {
      /* silent */
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  useEffect(() => {
    if (open) fetchNotifications();
  }, [open, fetchNotifications]);

  useRealtime('realtime:notification', () => {
    fetchNotifications();
  }, [fetchNotifications]);

  useRealtime('realtime:update', (payload) => {
    if (payload?.type === 'registration' || payload?.type === 'user_created') {
      fetchNotifications();
    }
  }, [fetchNotifications]);

  const markAsRead = async (id, e) => {
    e?.stopPropagation();
    try {
      await api.put(`/notifications/${id}/read`);
      fetchNotifications();
    } catch {
      toast.error('Failed to mark notification as read');
    }
  };

  const markAllRead = async () => {
    try {
      await api.put('/notifications/read-all');
      toast.success('All notifications marked as read');
      fetchNotifications();
    } catch {
      toast.error('Failed to update notifications');
    }
  };

  const handleNotificationClick = async (n) => {
    if (!n.isRead) {
      try {
        await api.put(`/notifications/${n.id}/read`);
        fetchNotifications();
      } catch {
        /* continue navigation */
      }
    }
    setOpen(false);
    if (n.link) {
      navigate(n.link.startsWith('/') ? n.link : `/${n.link}`);
    }
  };

  return (
    <div className="relative" ref={buttonRef}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="relative p-2 rounded-lg text-ink-muted dark:text-gray-400 hover:bg-surface-container dark:hover:bg-gray-800 transition-colors"
        aria-label="Notifications"
        aria-expanded={open}
      >
        <FiBell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute top-0.5 right-0.5 min-w-[1rem] h-4 px-0.5 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-[100]" onClick={() => setOpen(false)} aria-hidden="true" />
          <div
            className="fixed right-4 top-[4.25rem] w-[min(24rem,calc(100vw-2rem))] bg-white dark:bg-gray-800 rounded-xl border border-border dark:border-gray-700 shadow-card-lg z-[110] modal-enter overflow-hidden"
            role="dialog"
            aria-label="Notifications"
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-border dark:border-gray-700">
              <h3 className="text-sm font-bold text-ink dark:text-gray-100">Notifications</h3>
              <div className="flex items-center gap-2">
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={markAllRead}
                    className="text-xs font-semibold text-primary-700 dark:text-primary-400 hover:underline"
                  >
                    Mark all read
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="p-1 rounded hover:bg-surface-container dark:hover:bg-gray-700 text-ink-muted dark:text-gray-400"
                >
                  <FiX className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="max-h-80 overflow-y-auto">
              {notifications.length === 0 ? (
                <p className="text-sm text-ink-subtle dark:text-gray-500 text-center py-8">No notifications</p>
              ) : (
                notifications.map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => handleNotificationClick(n)}
                    className={`w-full text-left px-4 py-3 border-b border-border dark:border-gray-700 last:border-0 hover:bg-surface-low dark:hover:bg-gray-700/50 transition-colors ${
                      !n.isRead ? 'bg-primary-50/50 dark:bg-primary-900/20' : ''
                    }`}
                  >
                    <div className="flex justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-ink dark:text-gray-100 truncate">{n.title}</p>
                        <p className="text-xs text-ink-muted dark:text-gray-400 mt-0.5 line-clamp-2">{n.message}</p>
                        <p className="text-[10px] text-ink-subtle dark:text-gray-500 mt-1">
                          {new Date(n.createdAt).toLocaleString()}
                        </p>
                      </div>
                      {!n.isRead && (
                        <span
                          role="button"
                          tabIndex={0}
                          onClick={(e) => markAsRead(n.id, e)}
                          onKeyDown={(e) => e.key === 'Enter' && markAsRead(n.id, e)}
                          className="flex-shrink-0 p-1 text-primary-700 dark:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/40 rounded"
                          title="Mark as read"
                        >
                          <FiCheck className="w-4 h-4" />
                        </span>
                      )}
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default NotificationsPanel;
