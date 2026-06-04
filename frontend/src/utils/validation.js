/**
 * Client-side validation — mirrors backend rules in backend/src/utils/validation.js
 */

const EMAIL_REGEX =
  /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i;

const NAME_REGEX = /^[a-zA-ZÀ-ÿ][a-zA-ZÀ-ÿ\s'-]{1,49}$/;
const PHONE_REGEX = /^\+?[0-9][0-9\s\-().]{6,19}$/;

export function validateEmail(email) {
  if (email == null || typeof email !== 'string') {
    return { valid: false, message: 'Email is required' };
  }
  const trimmed = email.trim();
  if (!trimmed) return { valid: false, message: 'Email is required' };
  if (/\s/.test(trimmed)) return { valid: false, message: 'Email cannot contain spaces' };
  if (!trimmed.includes('@')) {
    return { valid: false, message: 'Email must include @ (e.g. name@company.com)' };
  }
  if (trimmed.split('@').length !== 2) {
    return { valid: false, message: 'Email must contain exactly one @ symbol' };
  }
  const [local, domain] = trimmed.split('@');
  if (!local) return { valid: false, message: 'Enter the part before @ in your email' };
  if (!domain || !domain.includes('.')) {
    return { valid: false, message: 'Email must include a valid domain (e.g. name@company.com)' };
  }
  if (trimmed.length > 254) return { valid: false, message: 'Email is too long' };
  const normalized = trimmed.toLowerCase();
  if (!EMAIL_REGEX.test(normalized)) {
    return { valid: false, message: 'Enter a valid email address (e.g. name@company.com)' };
  }
  return { valid: true, value: normalized };
}

export function validatePassword(password, { minLength = 6, maxLength = 128, label = 'Password' } = {}) {
  if (password == null || typeof password !== 'string') {
    return { valid: false, message: `${label} is required` };
  }
  const value = password.trim();
  if (!value) return { valid: false, message: `${label} is required` };
  if (value.length < minLength) {
    return { valid: false, message: `${label} must be at least ${minLength} characters` };
  }
  if (value.length > maxLength) {
    return { valid: false, message: `${label} must be at most ${maxLength} characters` };
  }
  return { valid: true, value };
}

export function validateName(name, label = 'Name') {
  if (name == null || typeof name !== 'string') {
    return { valid: false, message: `${label} is required` };
  }
  const trimmed = name.trim();
  if (!trimmed) return { valid: false, message: `${label} is required` };
  if (trimmed.length < 2) return { valid: false, message: `${label} must be at least 2 characters` };
  if (trimmed.length > 50) return { valid: false, message: `${label} must be at most 50 characters` };
  if (!NAME_REGEX.test(trimmed)) {
    return {
      valid: false,
      message: `${label} may only contain letters, spaces, hyphens, and apostrophes`,
    };
  }
  return { valid: true, value: trimmed };
}

export function validatePhone(phone, { required = false } = {}) {
  if (phone == null || phone === '') {
    if (required) return { valid: false, message: 'Phone number is required' };
    return { valid: true, value: '' };
  }
  const trimmed = String(phone).trim();
  if (!trimmed) {
    if (required) return { valid: false, message: 'Phone number is required' };
    return { valid: true, value: '' };
  }
  if (!PHONE_REGEX.test(trimmed)) {
    return { valid: false, message: 'Enter a valid phone number (7–20 digits)' };
  }
  return { valid: true, value: trimmed };
}

export function validateOtpCode(code) {
  const digits = String(code || '').trim().replace(/\D/g, '');
  if (digits.length !== 6) {
    return { valid: false, message: 'Verification code must be 6 digits' };
  }
  return { valid: true, value: digits };
}

export function validateLogin({ email, password }) {
  const errors = {};
  const e = validateEmail(email);
  if (!e.valid) errors.email = e.message;
  if (!password || !String(password).trim()) {
    errors.password = 'Password is required';
  }
  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateCreateUser(form) {
  const errors = {};
  const fn = validateName(form.firstName, 'First name');
  const ln = validateName(form.lastName, 'Last name');
  const em = validateEmail(form.email);
  const ph = validatePhone(form.phone);
  if (!fn.valid) errors.firstName = fn.message;
  if (!ln.valid) errors.lastName = ln.message;
  if (!em.valid) errors.email = em.message;
  if (!ph.valid) errors.phone = ph.message;
  if (!['USER', 'INSPECTOR'].includes(form.role)) {
    errors.role = 'Select a valid role';
  }
  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateProfileUpdate(form) {
  const errors = {};
  const fn = validateName(form.firstName, 'First name');
  const ln = validateName(form.lastName, 'Last name');
  const ph = validatePhone(form.phone);
  if (!fn.valid) errors.firstName = fn.message;
  if (!ln.valid) errors.lastName = ln.message;
  if (!ph.valid) errors.phone = ph.message;
  return { valid: Object.keys(errors).length === 0, errors };
}

/** First validation error message for toast */
export function firstError(errors) {
  const key = Object.keys(errors)[0];
  return key ? errors[key] : 'Please fix the highlighted fields';
}

function parseDateOnly(value) {
  if (!value) return null;
  const d = new Date(`${String(value).trim()}T00:00:00`);
  return Number.isNaN(d.getTime()) ? null : d;
}

function startOfToday() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

/** YYYY-MM-DD for HTML date input max/min attributes */
export function todayDateString() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function validateRequiredString(value, label, { min = 1, max = 500 } = {}) {
  if (value == null || typeof value !== 'string') {
    return { valid: false, message: `${label} is required` };
  }
  const trimmed = value.trim();
  if (trimmed.length < min) {
    return { valid: false, message: `${label} is required` };
  }
  if (trimmed.length > max) {
    return { valid: false, message: `${label} must be at most ${max} characters` };
  }
  return { valid: true, value: trimmed };
}

export function validateRequiredSelect(value, label) {
  if (value == null || String(value).trim() === '') {
    return { valid: false, message: `Please select ${label}` };
  }
  return { valid: true, value: String(value).trim() };
}

export function validateDateNotAfterToday(value, label = 'Date') {
  if (!value || !String(value).trim()) {
    return { valid: false, message: `${label} is required` };
  }
  const d = parseDateOnly(value);
  if (!d) {
    return { valid: false, message: `${label} must be a valid date` };
  }
  if (d > startOfToday()) {
    return {
      valid: false,
      message: `${label} cannot be after today. Please choose today or an earlier date.`,
    };
  }
  return { valid: true, value: value.trim() };
}

export function validateDateNotBeforeToday(value, label = 'Date') {
  if (!value || !String(value).trim()) {
    return { valid: false, message: `${label} is required` };
  }
  const d = parseDateOnly(value);
  if (!d) {
    return { valid: false, message: `${label} must be a valid date` };
  }
  if (d < startOfToday()) {
    return {
      valid: false,
      message: `${label} cannot be in the past. Please choose today or a future date.`,
    };
  }
  return { valid: true, value: value.trim() };
}

export function validateExpiryAfterInstallation(expiryDate, installationDate) {
  if (!expiryDate || !String(expiryDate).trim()) {
    return { valid: false, message: 'Expiry date is required' };
  }
  if (!installationDate || !String(installationDate).trim()) {
    return { valid: false, message: 'Installation date is required' };
  }
  const expiry = parseDateOnly(expiryDate);
  const install = parseDateOnly(installationDate);
  if (!expiry || !install) {
    return { valid: false, message: 'Please enter valid dates' };
  }
  if (expiry <= install) {
    return { valid: false, message: 'Expiry date must be after the installation date' };
  }
  return { valid: true };
}

export function validateRegister(form) {
  const errors = {};
  const fn = validateName(form.firstName, 'First name');
  const ln = validateName(form.lastName, 'Last name');
  const em = validateEmail(form.email);
  const pw = validatePassword(form.password);
  if (!fn.valid) errors.firstName = fn.message;
  if (!ln.valid) errors.lastName = ln.message;
  if (!em.valid) errors.email = em.message;
  if (!pw.valid) errors.password = pw.message;
  if (!form.confirmPassword?.trim()) {
    errors.confirmPassword = 'Please confirm your password';
  } else if (form.password !== form.confirmPassword) {
    errors.confirmPassword = 'Passwords do not match';
  }
  return { valid: Object.keys(errors).length === 0, errors, normalizedEmail: em.valid ? em.value : undefined };
}

export function validateChangePassword(form) {
  const errors = {};
  if (!form.currentPassword?.trim()) errors.currentPassword = 'Current password is required';
  const np = validatePassword(form.newPassword, { label: 'New password' });
  if (!np.valid) errors.newPassword = np.message;
  if (!form.confirmPassword?.trim()) {
    errors.confirmPassword = 'Please confirm your new password';
  } else if (form.newPassword !== form.confirmPassword) {
    errors.confirmPassword = 'Passwords do not match';
  }
  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateExtinguisherForm(form) {
  const errors = {};
  const serial = validateRequiredString(form.serialNumber, 'Serial number', { max: 50 });
  const location = validateRequiredString(form.location, 'Location', { max: 200 });
  const install = validateDateNotAfterToday(form.installationDate, 'Installation date');
  const expiry = validateExpiryAfterInstallation(form.expiryDate, form.installationDate);

  if (!serial.valid) errors.serialNumber = serial.message;
  if (!location.valid) errors.location = location.message;
  if (!install.valid) errors.installationDate = install.message;
  if (!expiry.valid) errors.expiryDate = expiry.message;

  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateMaintenanceForm(form) {
  const errors = {};
  const ext = validateRequiredSelect(form.extinguisherId, 'a fire extinguisher');
  const action = validateRequiredString(form.actionTaken, 'Action taken', { max: 500 });
  const date = validateDateNotAfterToday(form.maintenanceDate, 'Maintenance date');

  if (!ext.valid) errors.extinguisherId = ext.message;
  if (!action.valid) errors.actionTaken = action.message;
  if (!date.valid) errors.maintenanceDate = date.message;

  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateInspectionScheduleForm(form) {
  const errors = {};
  const ext = validateRequiredSelect(form.extinguisherId, 'a fire extinguisher');
  const insp = validateRequiredSelect(form.inspectorId, 'an inspector');
  const date = validateDateNotBeforeToday(form.scheduledDate, 'Scheduled date');
  const time = validateRequiredString(form.scheduledTime, 'Scheduled time', { max: 5 });

  if (!ext.valid) errors.extinguisherId = ext.message;
  if (!insp.valid) errors.inspectorId = insp.message;
  if (!date.valid) errors.scheduledDate = date.message;
  if (!time.valid) errors.scheduledTime = time.message;
  else if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time.value)) {
    errors.scheduledTime = 'Scheduled time must be in HH:MM format (24-hour)';
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateInspectionCompleteForm(form) {
  const errors = {};
  const result = validateRequiredSelect(form.result, 'an inspection result');
  if (!result.valid) errors.result = result.message;
  else if (!['PASS', 'FAIL', 'NEEDS_MAINTENANCE'].includes(result.value)) {
    errors.result = 'Please select a valid result';
  }
  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateResetPasswordForm(form) {
  const errors = {};
  const em = validateEmail(form.email);
  const otp = validateOtpCode(form.code);
  const np = validatePassword(form.newPassword, { label: 'New password' });
  const cp = validatePassword(form.confirmPassword, { label: 'Confirm password' });

  if (!em.valid) errors.email = em.message;
  if (!otp.valid) errors.code = otp.message;
  if (!np.valid) errors.newPassword = np.message;
  if (!cp.valid) errors.confirmPassword = cp.message;
  if (np.valid && cp.valid && form.newPassword !== form.confirmPassword) {
    errors.confirmPassword = 'Passwords do not match';
  }
  return { valid: Object.keys(errors).length === 0, errors, email: em.valid ? em.value : null };
}
