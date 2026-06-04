import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';
import { validateProfileUpdate, validateChangePassword } from '../utils/validation';
import { getApiErrorMessage } from '../utils/apiErrors';
import FieldError from '../components/FieldError';
import { FiUser, FiMail, FiPhone, FiShield, FiEdit2, FiLock, FiCheck, FiX } from 'react-icons/fi';

const Profile = () => {
  const { user, fetchProfile } = useAuth();
  const [editing, setEditing]           = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

  const [profileData, setProfileData] = useState({
    firstName: user?.firstName || '',
    lastName:  user?.lastName  || '',
    phone:     user?.phone     || '',
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: '', newPassword: '', confirmPassword: '',
  });
  const [profileErrors, setProfileErrors] = useState({});
  const [passwordErrors, setPasswordErrors] = useState({});

  const initials = `${user?.firstName?.[0] ?? ''}${user?.lastName?.[0] ?? ''}`.toUpperCase();

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    const check = validateProfileUpdate(profileData);
    setProfileErrors(check.errors);
    if (!check.valid) {
      toast.error(Object.values(check.errors)[0]);
      return;
    }
    try {
      await api.put('/users/profile', {
        firstName: profileData.firstName.trim(),
        lastName: profileData.lastName.trim(),
        phone: profileData.phone.trim() || null,
      });
      toast.success('Profile updated successfully');
      setEditing(false);
      setProfileErrors({});
      fetchProfile();
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Update failed'));
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    const check = validateChangePassword(passwordData);
    setPasswordErrors(check.errors);
    if (!check.valid) {
      toast.error(Object.values(check.errors)[0]);
      return;
    }
    try {
      await api.put('/users/change-password', {
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword.trim(),
      });
      toast.success('Password changed successfully');
      setChangingPassword(false);
      setPasswordErrors({});
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Password change failed'));
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold text-ink">My Profile</h1>
        <p className="text-sm text-ink-muted mt-0.5">Manage your personal information and security settings.</p>
      </div>

      {/* Profile hero card */}
      <div className="card p-6 flex flex-col sm:flex-row items-start sm:items-center gap-5">
        <div className="w-16 h-16 rounded-2xl bg-primary-700 flex items-center justify-center text-xl font-bold text-white flex-shrink-0">
          {initials}
        </div>
        <div className="flex-1 min-w-0">
          <h2 className="text-xl font-bold text-ink">{user?.firstName} {user?.lastName}</h2>
          <p className="text-sm text-ink-muted mt-0.5">{user?.email}</p>
          <span className="inline-flex items-center gap-1.5 mt-2 px-2.5 py-1 rounded-lg bg-primary-50 text-primary-700 text-xs font-semibold capitalize">
            <FiShield className="w-3.5 h-3.5" />
            {user?.role?.toLowerCase()}
          </span>
        </div>
      </div>

      {/* Personal information */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-sm font-bold text-ink flex items-center gap-2">
            <FiUser className="w-4 h-4 text-primary-700" /> Personal Information
          </h3>
          {!editing && (
            <button onClick={() => setEditing(true)} className="flex items-center gap-1.5 text-sm font-semibold text-primary-700 hover:text-primary-800 transition-colors">
              <FiEdit2 className="w-3.5 h-3.5" /> Edit
            </button>
          )}
        </div>

        {editing ? (
          <form onSubmit={handleProfileUpdate} className="space-y-4" noValidate>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-ink mb-1.5">First Name</label>
                <input
                  type="text"
                  value={profileData.firstName}
                  onChange={(e) => {
                    setProfileData({ ...profileData, firstName: e.target.value });
                    if (profileErrors.firstName) setProfileErrors((p) => ({ ...p, firstName: undefined }));
                  }}
                  className={`input-base ${profileErrors.firstName ? 'border-red-500' : ''}`}
                />
                <FieldError message={profileErrors.firstName} />
              </div>
              <div>
                <label className="block text-sm font-semibold text-ink mb-1.5">Last Name</label>
                <input
                  type="text"
                  value={profileData.lastName}
                  onChange={(e) => {
                    setProfileData({ ...profileData, lastName: e.target.value });
                    if (profileErrors.lastName) setProfileErrors((p) => ({ ...p, lastName: undefined }));
                  }}
                  className={`input-base ${profileErrors.lastName ? 'border-red-500' : ''}`}
                />
                <FieldError message={profileErrors.lastName} />
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-ink mb-1.5">Phone</label>
              <input
                type="text"
                value={profileData.phone}
                onChange={(e) => {
                  setProfileData({ ...profileData, phone: e.target.value });
                  if (profileErrors.phone) setProfileErrors((p) => ({ ...p, phone: undefined }));
                }}
                className={`input-base ${profileErrors.phone ? 'border-red-500' : ''}`}
                placeholder="+1 555 000 0000"
              />
              <FieldError message={profileErrors.phone} />
            </div>
            <div className="flex gap-3 pt-1">
              <button type="submit" className="btn-primary">
                <FiCheck className="w-4 h-4" /> Save Changes
              </button>
              <button type="button" onClick={() => setEditing(false)} className="btn-ghost">
                <FiX className="w-4 h-4" /> Cancel
              </button>
            </div>
          </form>
        ) : (
          <dl className="space-y-0">
            {[
              { icon: FiUser,   label: 'Full Name', value: `${user?.firstName} ${user?.lastName}` },
              { icon: FiMail,   label: 'Email',     value: user?.email },
              { icon: FiShield, label: 'Role',      value: user?.role },
              { icon: FiPhone,  label: 'Phone',     value: user?.phone || 'Not set' },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-center justify-between py-3 border-b border-border last:border-0 gap-4">
                <dt className="flex items-center gap-2 text-xs font-semibold text-ink-subtle min-w-[100px]">
                  <Icon className="w-3.5 h-3.5" /> {label}
                </dt>
                <dd className="text-sm font-medium text-ink text-right truncate">{value}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>

      {/* Security */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-sm font-bold text-ink flex items-center gap-2">
            <FiLock className="w-4 h-4 text-primary-700" /> Security
          </h3>
          {!changingPassword && (
            <button onClick={() => setChangingPassword(true)} className="flex items-center gap-1.5 text-sm font-semibold text-primary-700 hover:text-primary-800 transition-colors">
              <FiEdit2 className="w-3.5 h-3.5" /> Change Password
            </button>
          )}
        </div>

        {changingPassword ? (
          <form onSubmit={handlePasswordChange} className="space-y-4" noValidate>
            {[
              { name: 'currentPassword', label: 'Current Password' },
              { name: 'newPassword', label: 'New Password' },
              { name: 'confirmPassword', label: 'Confirm New Password' },
            ].map(({ name, label }) => (
              <div key={name}>
                <label className="block text-sm font-semibold text-ink mb-1.5">{label}</label>
                <input
                  type="password"
                  value={passwordData[name]}
                  onChange={(e) => {
                    setPasswordData({ ...passwordData, [name]: e.target.value });
                    if (passwordErrors[name]) setPasswordErrors((p) => ({ ...p, [name]: undefined }));
                  }}
                  className={`input-base ${passwordErrors[name] ? 'border-red-500' : ''}`}
                />
                <FieldError message={passwordErrors[name]} />
              </div>
            ))}
            <div className="flex gap-3 pt-1">
              <button type="submit" className="btn-primary">
                <FiCheck className="w-4 h-4" /> Update Password
              </button>
              <button type="button" onClick={() => setChangingPassword(false)} className="btn-ghost">
                <FiX className="w-4 h-4" /> Cancel
              </button>
            </div>
          </form>
        ) : (
          <p className="text-sm text-ink-subtle">
            Use a strong password with at least 6 characters. We recommend mixing letters, numbers, and symbols.
          </p>
        )}
      </div>
    </div>
  );
};

export default Profile;
