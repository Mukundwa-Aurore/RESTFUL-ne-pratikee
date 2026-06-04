import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { validateEmail } from '../utils/validation';
import { getApiErrorMessage } from '../utils/apiErrors';
import FieldError from '../components/FieldError';
import toast from 'react-hot-toast';
import { FiMail, FiShield, FiArrowLeft } from 'react-icons/fi';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const em = validateEmail(email);
    if (!em.valid) {
      setErrors({ email: em.message });
      toast.error(em.message);
      return;
    }

    setLoading(true);
    setErrors({});
    try {
      const res = await api.post('/auth/forgot-password', { email: em.value });
      toast.success(res.data.message || 'Reset code sent to your email');
      if (res.data.data?.devOtp) {
        toast(`Dev code: ${res.data.data.devOtp}`, { icon: '🔑' });
      }
      navigate(`/reset-password?email=${encodeURIComponent(em.value)}`);
    } catch (error) {
      const msg = getApiErrorMessage(error, 'Could not send reset code');
      toast.error(msg);
      if (error.response?.status === 404) {
        setErrors({ email: 'No account found with this email address.' });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface dark:bg-gray-950 px-4">
      <div className="card w-full max-w-md p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-lg bg-primary-700 flex items-center justify-center">
            <FiShield className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-ink dark:text-gray-100">Forgot password</h1>
            <p className="text-sm text-ink-muted dark:text-gray-400">
              Enter your registered email. We will send a 6-digit code.
            </p>
          </div>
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
                  if (errors.email) setErrors({});
                }}
                placeholder="you@company.com"
                className={`input-base pl-9 ${errors.email ? 'border-red-500 focus:ring-red-500' : ''}`}
                aria-invalid={!!errors.email}
              />
            </div>
            <FieldError message={errors.email} />
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? 'Sending code…' : 'Send reset code'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm">
          <Link
            to="/login"
            className="inline-flex items-center gap-1 font-semibold text-primary-700 dark:text-primary-400 hover:underline"
          >
            <FiArrowLeft className="w-4 h-4" />
            Back to sign in
          </Link>
        </p>
      </div>
    </div>
  );
};

export default ForgotPassword;
