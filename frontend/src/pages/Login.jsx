import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getDashboardPath } from '../utils/roles';
import { validateLogin } from '../utils/validation';
import { getApiErrorMessage } from '../utils/apiErrors';
import FieldError from '../components/FieldError';
import toast from 'react-hot-toast';
import { FiMail, FiLock, FiEye, FiEyeOff, FiShield } from 'react-icons/fi';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPwd, setShowPwd] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const check = validateLogin({ email, password });
    setErrors(check.errors);
    if (!check.valid) {
      toast.error(Object.values(check.errors)[0]);
      return;
    }

    setLoading(true);
    try {
      const userData = await login(email.trim(), password);
      toast.success('Login successful');
      navigate(getDashboardPath(userData.role));
    } catch (error) {
      const data = error.response?.data;
      if (data?.requiresOtp && data?.email) {
        toast.error(data.error || 'Verify your email first');
        navigate(`/verify-otp?email=${encodeURIComponent(data.email)}`);
        return;
      }
      toast.error(getApiErrorMessage(error, 'Login failed. Check your credentials.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-surface dark:bg-gray-950 transition-colors">
      <div className="hidden lg:flex lg:w-1/2 bg-primary-700 flex-col justify-between p-12 relative overflow-hidden">
        <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-white/5 pointer-events-none" />
        <div className="absolute -bottom-32 -right-16 w-[28rem] h-[28rem] rounded-full bg-white/5 pointer-events-none" />

        <div className="flex items-center gap-3 relative z-10">
          <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
            <FiShield className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold text-white tracking-tight">TZW LTD</span>
        </div>

        <div className="relative z-10">
          <h2 className="text-4xl font-bold text-white leading-snug mb-4">
            Fire Extinguisher<br />Management System
          </h2>
          <p className="text-primary-100 text-base leading-relaxed max-w-xs">
            Track, inspect, and maintain your fire safety assets from a single, powerful dashboard.
          </p>
        </div>

        <div className="flex gap-6 relative z-10">
          {[
            { value: '100%', label: 'Uptime' },
            { value: 'Real-time', label: 'Alerts' },
            { value: 'Audit-ready', label: 'Reports' },
          ].map((stat) => (
            <div key={stat.label}>
              <p className="text-white font-bold text-lg">{stat.value}</p>
              <p className="text-primary-200 text-xs">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <div className="flex lg:hidden items-center gap-2 mb-8">
            <div className="w-8 h-8 bg-primary-700 rounded-lg flex items-center justify-center">
              <FiShield className="w-4 h-4 text-white" />
            </div>
            <span className="text-lg font-bold text-ink dark:text-white">TZW LTD</span>
          </div>

          <div className="mb-8">
            <h1 className="text-2xl font-bold text-ink dark:text-white">Sign in</h1>
            <p className="text-sm text-ink-muted dark:text-gray-400 mt-1">Enter your credentials to access your account.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label className="block text-sm font-semibold text-ink dark:text-gray-200 mb-1.5" htmlFor="email">
                Email address
              </label>
              <div className="relative">
                <FiMail className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-subtle w-4 h-4 pointer-events-none" />
                <input
                  id="email"
                  type="text"
                  inputMode="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value.replace(/\s/g, ''));
                    if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                  }}
                  placeholder="you@company.com"
                  className={`input-base pl-9 ${errors.email ? 'border-red-500 focus:ring-red-500' : ''}`}
                  aria-invalid={!!errors.email}
                />
              </div>
              <FieldError message={errors.email} />
            </div>

            <div>
              <label className="block text-sm font-semibold text-ink dark:text-gray-200 mb-1.5" htmlFor="password">
                Password
              </label>
              <div className="relative">
                <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-subtle w-4 h-4 pointer-events-none" />
                <input
                  id="password"
                  type={showPwd ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }));
                  }}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  className={`input-base pl-9 pr-10 ${errors.password ? 'border-red-500 focus:ring-red-500' : ''}`}
                  aria-invalid={!!errors.password}
                />
                <button
                  type="button"
                  onClick={() => setShowPwd(!showPwd)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-subtle hover:text-ink transition-colors"
                  aria-label={showPwd ? 'Hide password' : 'Show password'}
                >
                  {showPwd ? <FiEyeOff className="w-4 h-4" /> : <FiEye className="w-4 h-4" />}
                </button>
              </div>
              <FieldError message={errors.password} />
            </div>

            <div className="flex justify-end -mt-1">
              <Link
                to="/forgot-password"
                className="text-sm font-semibold text-primary-700 dark:text-primary-400 hover:underline"
              >
                Forgot password?
              </Link>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full mt-2">
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Signing in…
                </>
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-ink-muted dark:text-gray-400">
            Don&apos;t have an account?{' '}
            <Link to="/register" className="font-semibold text-primary-700 dark:text-primary-400 hover:text-primary-800 transition-colors">
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
