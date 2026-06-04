import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getDashboardPath } from '../utils/roles';
import { validateRegister } from '../utils/validation';
import { getApiErrorMessage } from '../utils/apiErrors';
import FieldError from '../components/FieldError';
import toast from 'react-hot-toast';
import { FiUser, FiMail, FiLock, FiEye, FiEyeOff, FiShield } from 'react-icons/fi';

const Register = () => {
  const [formData, setFormData] = useState({
    firstName: '', lastName: '', email: '', password: '', confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPwd, setShowPwd] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    const next = name === 'email' ? value.replace(/\s/g, '') : value;
    setFormData((prev) => ({ ...prev, [name]: next }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const check = validateRegister(formData);
    setErrors(check.errors);
    if (!check.valid) {
      toast.error(Object.values(check.errors)[0]);
      return;
    }

    setLoading(true);
    try {
      const result = await register({
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        email: check.normalizedEmail || formData.email.trim().toLowerCase(),
        password: formData.password.trim(),
      });
      if (result?.requiresOtp) {
        toast.success('Check your email for the verification code');
        if (result.devOtp) toast(`Dev code: ${result.devOtp}`, { icon: '🔑' });
        navigate(`/verify-otp?email=${encodeURIComponent(result.email)}`);
        return;
      }
      toast.success('Account created successfully');
      navigate(getDashboardPath(result.role));
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Registration failed'));
    } finally {
      setLoading(false);
    }
  };

  const fieldClass = (name) =>
    `input-base pl-9 ${errors[name] ? 'border-red-500 focus:ring-red-500' : ''}`;

  return (
    <div className="min-h-screen flex bg-surface dark:bg-gray-950">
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
            Join the Fire<br />Safety Platform
          </h2>
          <p className="text-primary-100 text-base leading-relaxed max-w-xs">
            Create your account and start managing fire extinguisher compliance with confidence.
          </p>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-ink dark:text-white">Create account</h1>
            <p className="text-sm text-ink-muted dark:text-gray-400 mt-1">All fields are required. Use a valid email with @.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div className="grid grid-cols-2 gap-3">
              {[
                { name: 'firstName', label: 'First name', placeholder: 'John' },
                { name: 'lastName', label: 'Last name', placeholder: 'Doe' },
              ].map(({ name, label, placeholder }) => (
                <div key={name}>
                  <label className="block text-sm font-semibold text-ink dark:text-gray-200 mb-1.5" htmlFor={name}>
                    {label}
                  </label>
                  <div className="relative">
                    <FiUser className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-subtle w-4 h-4 pointer-events-none" />
                    <input
                      id={name}
                      type="text"
                      name={name}
                      value={formData[name]}
                      onChange={handleChange}
                      placeholder={placeholder}
                      className={fieldClass(name)}
                      aria-invalid={!!errors[name]}
                    />
                  </div>
                  <FieldError message={errors[name]} />
                </div>
              ))}
            </div>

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
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="you@company.com"
                  autoComplete="email"
                  className={fieldClass('email')}
                  aria-invalid={!!errors.email}
                />
              </div>
              <FieldError message={errors.email} />
            </div>

            {[
              { name: 'password', label: 'Password', placeholder: 'Min 6 characters', show: showPwd, toggle: () => setShowPwd(!showPwd) },
              { name: 'confirmPassword', label: 'Confirm password', placeholder: '••••••••', show: showConfirm, toggle: () => setShowConfirm(!showConfirm) },
            ].map(({ name, label, placeholder, show, toggle }) => (
              <div key={name}>
                <label className="block text-sm font-semibold text-ink dark:text-gray-200 mb-1.5" htmlFor={name}>
                  {label}
                </label>
                <div className="relative">
                  <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-subtle w-4 h-4 pointer-events-none" />
                  <input
                    id={name}
                    type={show ? 'text' : 'password'}
                    name={name}
                    value={formData[name]}
                    onChange={handleChange}
                    placeholder={placeholder}
                    className={`input-base pl-9 pr-10 ${errors[name] ? 'border-red-500 focus:ring-red-500' : ''}`}
                    aria-invalid={!!errors[name]}
                  />
                  <button type="button" onClick={toggle} className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-subtle hover:text-ink transition-colors" aria-label={show ? 'Hide' : 'Show'}>
                    {show ? <FiEyeOff className="w-4 h-4" /> : <FiEye className="w-4 h-4" />}
                  </button>
                </div>
                <FieldError message={errors[name]} />
              </div>
            ))}

            <button type="submit" disabled={loading} className="btn-primary w-full mt-2">
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Creating account…
                </>
              ) : (
                'Create Account'
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-ink-muted dark:text-gray-400">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-primary-700 dark:text-primary-400 hover:text-primary-800 transition-colors">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
