import { useEffect, useCallback } from 'react';
import { getSocket } from '../services/socket';

export function useRealtime(event, handler, deps = []) {
  const stableHandler = useCallback(handler, deps);

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return undefined;

    socket.on(event, stableHandler);
    return () => socket.off(event, stableHandler);
  }, [event, stableHandler]);
}

export function useDashboardRefresh(refreshFn) {
  useRealtime('realtime:update', (payload) => {
    if (['inspection', 'inspection_completed', 'extinguisher', 'maintenance', 'registration', 'user_created'].includes(payload?.type)) {
      refreshFn();
    }
  }, [refreshFn]);
}
