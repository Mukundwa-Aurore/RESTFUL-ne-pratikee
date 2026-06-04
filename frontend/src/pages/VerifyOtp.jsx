import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { getDashboardPath } from '../utils/roles';
import { validateEmail, validateOtpCode } from '../utils/validation';
import { getApiErrorMessage } from '../utils/apiErrors';
import FieldError from '../components/FieldError';
import toast from 'react-hot-toast';
import { FiMail, FiShield } from 'react-icons/fi';

const VerifyOtp = () => {
  const [searchParams] = useSearchParams();
  const initialEmail = searchParams.get('email') || '';
  const [email, setEmail] = useState(initialEmail);
  const [code, setCode] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const { setUserFromToken } = useAuth();
  const navigate = useNavigate();

  const handleVerify = async (e) => {
    e.preventDefault();
    const err = {};
    const em = validateEmail(email);
    const otp = validateOtpCode(code);
    if (!em.valid) err.email = em.message;
    if (!otp.valid) err.code = otp.message;
    setErrors(err);
    if (Object.keys(err).length) {
      toast.error(Object.values(err)[0]);
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/auth/verify-otp', {
        email: em.value,
        code: otp.value,
      });
      const { user, token } = res.data.data;
      setUserFromToken(user, token);
      toast.success('Email verified — welcome!');
      navigate(getDashboardPath(user.role));
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Verification failed'));
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    const em = validateEmail(email);
    if (!em.valid) {
      setErrors({ email: em.message });
      toast.error(em.message);
      return;
    }
    try {
      const res = await api.post('/auth/resend-otp', { email: em.value });
      toast.success('New code sent to your email');
      if (res.data.data?.devOtp) {
        toast(`Dev code: ${res.data.data.devOtp}`, { icon: '🔑' });
      }
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Could not resend code'));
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
            <h1 className="text-xl font-bold text-ink dark:text-gray-100">Verify your email</h1>
            <p className="text-sm text-ink-muted dark:text-gray-400">Enter the 6-digit code we sent you</p>
          </div>
        </div>

        <form onSubmit={handleVerify} className="space-y-4" noValidate>
          <div>
            <label className="block text-xs font-semibold text-ink-muted dark:text-gray-400 mb-1">Email</label>
            <div className="relative">
              <FiMail className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-subtle w-4 h-4" />
              <input
                type="text"
                inputMode="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value.replace(/\s/g, ''));
                  if (errors.email) setErrors((p) => ({ ...p, email: undefined }));
                }}
                required
                className={`input-base pl-9 ${errors.email ? 'border-red-500' : ''}`}
                placeholder="you@company.com"
              />
            </div>
            <FieldError message={errors.email} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-ink-muted dark:text-gray-400 mb-1">Verification code</label>
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={code}
              onChange={(e) => {
                setCode(e.target.value.replace(/\D/g, '').slice(0, 6));
                if (errors.code) setErrors((p) => ({ ...p, code: undefined }));
              }}
              className={`input-base text-center text-lg tracking-[0.4em] font-mono ${errors.code ? 'border-red-500' : ''}`}
              placeholder="000000"
            />
            <FieldError message={errors.code} />
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? 'Verifying…' : 'Verify & Sign In'}
          </button>
        </form>

        <div className="mt-4 flex flex-col gap-2 text-center text-sm">
          <button type="button" onClick={handleResend} className="text-primary-700 dark:text-primary-400 font-semibold hover:underline">
            Resend code
          </button>
          <Link to="/login" className="text-ink-muted dark:text-gray-400 hover:text-ink dark:hover:text-gray-200">
            Back to sign in
          </Link>
        </div>
      </div>
    </div>
  );
};

export default VerifyOtp;
