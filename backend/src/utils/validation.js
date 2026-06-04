/**
 * Central validation rules — used by API validators and controllers.
 */

const EMAIL_REGEX =
  /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i;

const NAME_REGEX = /^[a-zA-ZÀ-ÿ][a-zA-ZÀ-ÿ\s'-]{1,49}$/;
const PHONE_REGEX = /^\+?[0-9][0-9\s\-().]{6,19}$/;
const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function validateEmail(email) {
  if (email == null || typeof email !== 'string') {
    return { valid: false, message: 'Email is required' };
  }

  const trimmed = email.trim();
  if (!trimmed) {
    return { valid: false, message: 'Email is required' };
  }

  if (/\s/.test(trimmed)) {
    return { valid: false, message: 'Email cannot contain spaces' };
  }

  if (!trimmed.includes('@')) {
    return { valid: false, message: 'Email must include @ (e.g. name@company.com)' };
  }

  const atParts = trimmed.split('@');
  if (atParts.length !== 2) {
    return { valid: false, message: 'Email must contain exactly one @ symbol' };
  }

  const [local, domain] = atParts;
  if (!local || local.length < 1) {
    return { valid: false, message: 'Enter the part before @ in your email' };
  }
  if (!domain || !domain.includes('.')) {
    return { valid: false, message: 'Email must include a valid domain (e.g. name@company.com)' };
  }

  if (trimmed.length > 254) {
    return { valid: false, message: 'Email is too long (max 254 characters)' };
  }

  const normalized = trimmed.toLowerCase();
  if (!EMAIL_REGEX.test(normalized)) {
    return { valid: false, message: 'Enter a valid email address (e.g. name@company.com)' };
  }

  return { valid: true, normalized };
}

function validatePassword(password, { minLength = 6, maxLength = 128, fieldLabel = 'Password' } = {}) {
  if (password == null || typeof password !== 'string') {
    return { valid: false, message: `${fieldLabel} is required` };
  }

  const value = password.trim();
  if (!value) {
    return { valid: false, message: `${fieldLabel} is required` };
  }

  if (value.length < minLength) {
    return { valid: false, message: `${fieldLabel} must be at least ${minLength} characters` };
  }

  if (value.length > maxLength) {
    return { valid: false, message: `${fieldLabel} must be at most ${maxLength} characters` };
  }

  if (/\s/.test(password) && password.trim().length !== password.length) {
    return { valid: false, message: `${fieldLabel} cannot have leading or trailing spaces` };
  }

  return { valid: true, value };
}

function validateName(name, fieldLabel = 'Name') {
  if (name == null || typeof name !== 'string') {
    return { valid: false, message: `${fieldLabel} is required` };
  }

  const trimmed = name.trim();
  if (!trimmed) {
    return { valid: false, message: `${fieldLabel} is required` };
  }

  if (trimmed.length < 2) {
    return { valid: false, message: `${fieldLabel} must be at least 2 characters` };
  }

  if (trimmed.length > 50) {
    return { valid: false, message: `${fieldLabel} must be at most 50 characters` };
  }

  if (!NAME_REGEX.test(trimmed)) {
    return {
      valid: false,
      message: `${fieldLabel} may only contain letters, spaces, hyphens, and apostrophes`,
    };
  }

  return { valid: true, value: trimmed };
}

function validatePhone(phone, { required = false } = {}) {
  if (phone == null || phone === '') {
    if (required) return { valid: false, message: 'Phone number is required' };
    return { valid: true, value: null };
  }

  if (typeof phone !== 'string') {
    return { valid: false, message: 'Invalid phone number' };
  }

  const trimmed = phone.trim();
  if (!trimmed) {
    if (required) return { valid: false, message: 'Phone number is required' };
    return { valid: true, value: null };
  }

  if (!PHONE_REGEX.test(trimmed)) {
    return { valid: false, message: 'Enter a valid phone number (7–20 digits)' };
  }

  return { valid: true, value: trimmed };
}

function validateOtpCode(code) {
  if (code == null || typeof code !== 'string') {
    return { valid: false, message: 'Verification code is required' };
  }

  const digits = code.trim().replace(/\D/g, '');
  if (digits.length !== 6) {
    return { valid: false, message: 'Verification code must be 6 digits' };
  }

  return { valid: true, value: digits };
}

function validateUuid(id, fieldLabel = 'ID') {
  if (!id || typeof id !== 'string' || !UUID_REGEX.test(id.trim())) {
    return { valid: false, message: `Invalid ${fieldLabel}` };
  }
  return { valid: true, value: id.trim() };
}

function validatePositiveInt(value, { min = 1, max = 9999, fieldLabel = 'Quantity' } = {}) {
  const num = Number(value);
  if (!Number.isInteger(num) || num < min || num > max) {
    return { valid: false, message: `${fieldLabel} must be a whole number between ${min} and ${max}` };
  }
  return { valid: true, value: num };
}

function validateRequiredString(value, fieldLabel, { min = 1, max = 500 } = {}) {
  if (value == null || typeof value !== 'string') {
    return { valid: false, message: `${fieldLabel} is required` };
  }
  const trimmed = value.trim();
  if (trimmed.length < min) {
    return { valid: false, message: `${fieldLabel} is required` };
  }
  if (trimmed.length > max) {
    return { valid: false, message: `${fieldLabel} must be at most ${max} characters` };
  }
  return { valid: true, value: trimmed };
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

function todayDateString() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function validateIsoDate(value, fieldLabel = 'Date') {
  if (!value) {
    return { valid: false, message: `${fieldLabel} is required` };
  }
  const d = parseDateOnly(value);
  if (!d) {
    return { valid: false, message: `${fieldLabel} must be a valid date` };
  }
  return { valid: true, value: d };
}

function validateDateNotAfterToday(value, fieldLabel = 'Date') {
  if (!value || !String(value).trim()) {
    return { valid: false, message: `${fieldLabel} is required` };
  }
  const d = parseDateOnly(value);
  if (!d) {
    return { valid: false, message: `${fieldLabel} must be a valid date` };
  }
  if (d > startOfToday()) {
    return {
      valid: false,
      message: `${fieldLabel} cannot be after today. Please choose today or an earlier date.`,
    };
  }
  return { valid: true, value: d };
}

function validateDateNotBeforeToday(value, fieldLabel = 'Date') {
  if (!value || !String(value).trim()) {
    return { valid: false, message: `${fieldLabel} is required` };
  }
  const d = parseDateOnly(value);
  if (!d) {
    return { valid: false, message: `${fieldLabel} must be a valid date` };
  }
  if (d < startOfToday()) {
    return {
      valid: false,
      message: `${fieldLabel} cannot be in the past. Please choose today or a future date.`,
    };
  }
  return { valid: true, value: d };
}

function validateExpiryAfterInstallation(expiryDate, installationDate) {
  const expiryCheck = validateIsoDate(expiryDate, 'Expiry date');
  if (!expiryCheck.valid) return expiryCheck;

  const installCheck = validateIsoDate(installationDate, 'Installation date');
  if (!installCheck.valid) return installCheck;

  if (expiryCheck.value <= installCheck.value) {
    return {
      valid: false,
      message: 'Expiry date must be after the installation date',
    };
  }
  return { valid: true, value: expiryCheck.value };
}

function validateRequiredSelect(value, fieldLabel) {
  if (value == null || String(value).trim() === '') {
    return { valid: false, message: `Please select ${fieldLabel}` };
  }
  return { valid: true, value: String(value).trim() };
}

module.exports = {
  validateEmail,
  validatePassword,
  validateName,
  validatePhone,
  validateOtpCode,
  validateUuid,
  validatePositiveInt,
  validateRequiredString,
  validateIsoDate,
  validateDateNotAfterToday,
  validateDateNotBeforeToday,
  validateExpiryAfterInstallation,
  validateRequiredSelect,
  todayDateString,
};
