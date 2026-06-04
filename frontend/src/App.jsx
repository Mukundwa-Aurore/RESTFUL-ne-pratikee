import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import DashboardRedirect from './components/DashboardRedirect';
import Login from './pages/Login';
import Register from './pages/Register';
import VerifyOtp from './pages/VerifyOtp';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Dashboard from './pages/Dashboard';
import Extinguishers from './pages/Extinguishers';
import ExtinguisherDetail from './pages/ExtinguisherDetail';
import Inspections from './pages/Inspections';
import Maintenance from './pages/Maintenance';
import Reports from './pages/Reports';
import Users from './pages/Users';
import Profile from './pages/Profile';
import ActivityLogs from './pages/ActivityLogs';
import Shop from './pages/Shop';
import Cart from './pages/Cart';
import Orders from './pages/Orders';

const routerFutureFlags = {
  v7_startTransition: true,
  v7_relativeSplatPath: true,
};

function App() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <Router future={routerFutureFlags}>
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              className: 'dark:!bg-gray-800 dark:!text-gray-100 dark:!border-gray-700',
            }}
          />
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/verify-otp" element={<VerifyOtp />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }
            >
              <Route index element={<DashboardRedirect />} />
              <Route path="dashboard/admin" element={<Dashboard requiredRole="ADMIN" />} />
              <Route path="dashboard/inspector" element={<Dashboard requiredRole="INSPECTOR" />} />
              <Route path="dashboard/user" element={<Dashboard requiredRole="USER" />} />
              <Route path="shop" element={<ProtectedRoute roles={['USER']}><Shop /></ProtectedRoute>} />
              <Route path="cart" element={<ProtectedRoute roles={['USER']}><Cart /></ProtectedRoute>} />
              <Route path="orders" element={<Orders />} />
              <Route path="extinguishers" element={<Extinguishers />} />
              <Route path="extinguishers/:id" element={<ExtinguisherDetail />} />
              <Route path="inspections" element={<Inspections />} />
              <Route path="maintenance" element={<ProtectedRoute roles={['ADMIN', 'INSPECTOR']}><Maintenance /></ProtectedRoute>} />
              <Route path="reports" element={<Reports />} />
              <Route path="users" element={<ProtectedRoute roles={['ADMIN']}><Users /></ProtectedRoute>} />
              <Route path="activity-logs" element={<ProtectedRoute roles={['ADMIN']}><ActivityLogs /></ProtectedRoute>} />
              <Route path="profile" element={<Profile />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Router>
      </ThemeProvider>
    </AuthProvider>
  );
}

export default App;
