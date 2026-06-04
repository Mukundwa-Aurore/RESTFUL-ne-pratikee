import { useState, useEffect, useCallback } from 'react';
import { Navigate } from 'react-router-dom';
import api from '../services/api';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { getDashboardPath } from '../utils/roles';
import { useDashboardRefresh } from '../hooks/useRealtime';
import { DashboardSkeleton } from '../components/dashboard/shared';
import AdminDashboard from '../components/dashboard/AdminDashboard';
import InspectorDashboard from '../components/dashboard/InspectorDashboard';
import UserDashboard from '../components/dashboard/UserDashboard';

const Dashboard = ({ requiredRole }) => {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboard = useCallback(async () => {
    try {
      const res = await api.get('/reports/dashboard');
      setData(res.data.data);
    } catch {
      toast.error('Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  useDashboardRefresh(() => {
    fetchDashboard();
  });

  if (user && requiredRole && user.role !== requiredRole) {
    return <Navigate to={getDashboardPath(user.role)} replace />;
  }

  if (loading) return <DashboardSkeleton />;

  const role = data?.role || user?.role;

  if (role === 'ADMIN') return <AdminDashboard data={data} />;
  if (role === 'INSPECTOR') return <InspectorDashboard data={data} />;
  return <UserDashboard data={data} />;
};

export default Dashboard;
