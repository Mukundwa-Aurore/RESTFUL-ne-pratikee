import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import api from '../services/api';
import { validateEmail } from '../utils/validation';
import { validateResetPasswordForm, firstError } from '../utils/validation';
import { getApiErrorMessage } from '../utils/apiErrors';
import FieldError from '../components/FieldError';
import toast from 'react-hot-toast';
import { FiMail, FiLock, FiShield, FiEye, FiEyeOff } from 'react-icons/fi';

const ResetPassword = () => {
  const [searchParams] = useSearchParams();
  const initialEmail = searchParams.get('email') || '';
  const [email, setEmail] = useState(initialEmail);
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPwd, setShowPwd] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const check = validateResetPasswordForm({ email, code, newPassword, confirmPassword });
    setErrors(check.errors);
    if (!check.valid) {
      toast.error(firstError(check.errors));
      return;
    }

    setLoading(true);
    try {
      await api.post('/auth/reset-password', {
        email: check.email,
        code: code.trim().replace(/\D/g, ''),
        newPassword: newPassword.trim(),
        confirmPassword: confirmPassword.trim(),
      });
      toast.success('Password updated. Sign in with your new password.');
      navigate('/login');
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Password reset failed'));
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
      const res = await api.post('/auth/resend-otp', {
        email: em.value,
        purpose: 'PASSWORD_RESET',
      });
      toast.success('New reset code sent');
      if (res.data.data?.devOtp) {
        toast(`Dev code: ${res.data.data.devOtp}`, { icon: '🔑' });
      }
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Could not resend code'));
    }
  };

  const clearError = (field) => {
    if (errors[field]) setErrors((p) => ({ ...p, [field]: undefined }));
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface dark:bg-gray-950 px-4 py-8">
      <div className="card w-full max-w-md p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-lg bg-primary-700 flex items-center justify-center">
            <FiShield className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-ink dark:text-gray-100">Reset password</h1>
            <p className="text-sm text-ink-muted dark:text-gray-400">
              Enter the 6-digit code from your email and choose a new password
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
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
                  clearError('email');
                }}
                className={`input-base pl-9 ${errors.email ? 'border-red-500' : ''}`}
                placeholder="you@company.com"
              />
            </div>
            <FieldError message={errors.email} />
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink-muted dark:text-gray-400 mb-1">
              Reset code from email
            </label>
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={code}
              onChange={(e) => {
                setCode(e.target.value.replace(/\D/g, '').slice(0, 6));
                clearError('code');
              }}
              className={`input-base text-center text-lg tracking-[0.4em] font-mono ${errors.code ? 'border-red-500' : ''}`}
              placeholder="000000"
            />
            <FieldError message={errors.code} />
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink-muted dark:text-gray-400 mb-1">New password</label>
            <div className="relative">
              <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-subtle w-4 h-4" />
              <input
                type={showPwd ? 'text' : 'password'}
                value={newPassword}
                onChange={(e) => {
                  setNewPassword(e.target.value);
                  clearError('newPassword');
                }}
                className={`input-base pl-9 pr-10 ${errors.newPassword ? 'border-red-500' : ''}`}
                autoComplete="new-password"
              />
              <button
                type="button"
                onClick={() => setShowPwd(!showPwd)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-subtle"
                aria-label={showPwd ? 'Hide password' : 'Show password'}
              >
                {showPwd ? <FiEyeOff className="w-4 h-4" /> : <FiEye className="w-4 h-4" />}
              </button>
            </div>
            <FieldError message={errors.newPassword} />
          </div>

          <div>
            <label className="block text-xs font-semibold text-ink-muted dark:text-gray-400 mb-1">
              Confirm new password
            </label>
            <div className="relative">
              <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-subtle w-4 h-4" />
              <input
                type={showConfirm ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  clearError('confirmPassword');
                }}
                className={`input-base pl-9 pr-10 ${errors.confirmPassword ? 'border-red-500' : ''}`}
                autoComplete="new-password"
              />
              <button
                type="button"
                onClick={() => setShowConfirm(!showConfirm)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-subtle"
                aria-label={showConfirm ? 'Hide password' : 'Show password'}
              >
                {showConfirm ? <FiEyeOff className="w-4 h-4" /> : <FiEye className="w-4 h-4" />}
              </button>
            </div>
            <FieldError message={errors.confirmPassword} />
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? 'Updating…' : 'Reset password'}
          </button>
        </form>

        <div className="mt-4 flex flex-col gap-2 text-center text-sm">
          <button
            type="button"
            onClick={handleResend}
            className="text-primary-700 dark:text-primary-400 font-semibold hover:underline"
          >
            Resend reset code
          </button>
          <Link to="/forgot-password" className="text-ink-muted dark:text-gray-400 hover:underline">
            Use a different email
          </Link>
          <Link to="/login" className="text-ink-muted dark:text-gray-400 hover:underline">
            Back to sign in
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;
