const { body, param, query } = require('express-validator');
const {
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
} = require('../utils/validation');

function custom(checkFn) {
  return (value) => {
    const result = checkFn(value);
    if (!result.valid) throw new Error(result.message);
    return true;
  };
}

const emailField = (field = 'email', { optional = false } = {}) => {
  const chain = body(field).trim();
  if (optional) {
    return chain.optional({ values: 'falsy' }).custom((v) => {
      if (!v) return true;
      return custom(() => validateEmail(v))(v);
    });
  }
  return chain.notEmpty().withMessage('Email is required').custom(custom(validateEmail));
};

const passwordField = (field = 'password', options = {}) =>
  body(field)
    .notEmpty()
    .withMessage(`${options.fieldLabel || 'Password'} is required`)
    .custom(custom((v) => validatePassword(v, options)));

const loginPasswordField = () =>
  body('password').notEmpty().withMessage('Password is required');

const firstNameField = (field = 'firstName', optional = false) => {
  const chain = body(field).trim();
  if (optional) {
    return chain.optional({ values: 'falsy' }).custom((v) => {
      if (!v) return true;
      return custom(() => validateName(v, 'First name'))(v);
    });
  }
  return chain.notEmpty().withMessage('First name is required').custom(custom((v) => validateName(v, 'First name')));
};

const lastNameField = (field = 'lastName', optional = false) => {
  const chain = body(field).trim();
  if (optional) {
    return chain.optional({ values: 'falsy' }).custom((v) => {
      if (!v) return true;
      return custom(() => validateName(v, 'Last name'))(v);
    });
  }
  return chain.notEmpty().withMessage('Last name is required').custom(custom((v) => validateName(v, 'Last name')));
};

const phoneField = (field = 'phone', optional = true) =>
  body(field)
    .optional({ values: 'falsy' })
    .trim()
    .custom(custom((v) => validatePhone(v, { required: !optional })));

const otpCodeField = () =>
  body('code')
    .trim()
    .notEmpty()
    .withMessage('Verification code is required')
    .custom(custom(validateOtpCode));

const uuidBodyField = (field) =>
  body(field).trim().notEmpty().withMessage(`${field} is required`).custom(custom((v) => validateUuid(v, field)));

const uuidParamField = (field = 'id') =>
  param(field).trim().custom(custom((v) => validateUuid(v, 'ID')));

const registerRules = [
  firstNameField(),
  lastNameField(),
  emailField(),
  passwordField('password', { minLength: 6, maxLength: 128 }),
];

const loginRules = [emailField(), loginPasswordField()];

const verifyOtpRules = [emailField(), otpCodeField()];

const resendOtpRules = [
  emailField(),
  body('purpose')
    .optional()
    .isIn(['REGISTER', 'PASSWORD_RESET'])
    .withMessage('Purpose must be REGISTER or PASSWORD_RESET'),
];

const forgotPasswordRules = [emailField()];

const resetPasswordRules = [
  emailField(),
  otpCodeField(),
  passwordField('newPassword', { fieldLabel: 'New password', minLength: 6, maxLength: 128 }),
  body('confirmPassword')
    .notEmpty()
    .withMessage('Please confirm your new password')
    .custom((value, { req }) => {
      if (!value || !String(value).trim()) {
        throw new Error('Please confirm your new password');
      }
      if (value !== req.body.newPassword) {
        throw new Error('Passwords do not match');
      }
      return true;
    }),
];

const changePasswordRules = [
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  passwordField('newPassword', { fieldLabel: 'New password', minLength: 6, maxLength: 128 }),
];

const createUserRules = [
  firstNameField(),
  lastNameField(),
  emailField(),
  body('role').isIn(['USER', 'INSPECTOR']).withMessage('Role must be USER or INSPECTOR'),
  phoneField('phone', true),
];

const updateProfileRules = [
  firstNameField('firstName', true),
  lastNameField('lastName', true),
  phoneField('phone', true),
  body('themePreference')
    .optional()
    .isIn(['LIGHT', 'DARK'])
    .withMessage('Theme must be LIGHT or DARK'),
];

const inspectionCreateRules = [
  uuidBodyField('extinguisherId'),
  uuidBodyField('inspectorId'),
  body('scheduledDate')
    .notEmpty()
    .withMessage('Scheduled date is required')
    .custom(custom((v) => validateDateNotBeforeToday(v, 'Scheduled date'))),
  body('scheduledTime')
    .trim()
    .notEmpty()
    .withMessage('Scheduled time is required')
    .matches(/^([01]\d|2[0-3]):[0-5]\d$/)
    .withMessage('Scheduled time must be in HH:MM format (24-hour)'),
  body('notes').optional({ values: 'falsy' }).trim().isLength({ max: 2000 }).withMessage('Notes are too long'),
];

const extinguisherCreateRules = [
  body('serialNumber')
    .trim()
    .notEmpty()
    .withMessage('Serial number is required')
    .isLength({ min: 2, max: 50 })
    .withMessage('Serial number must be 2–50 characters'),
  body('location')
    .trim()
    .notEmpty()
    .withMessage('Location is required')
    .isLength({ min: 2, max: 200 })
    .withMessage('Location must be 2–200 characters'),
  body('type')
    .isIn(['WATER', 'CO2', 'FOAM', 'DRY_CHEMICAL'])
    .withMessage('Invalid extinguisher type'),
  body('size')
    .isIn(['LB_1_5', 'LB_2_5', 'LB_5', 'LB_9', 'LB_12'])
    .withMessage('Invalid extinguisher size'),
  body('installationDate')
    .notEmpty()
    .withMessage('Installation date is required')
    .custom(custom((v) => validateDateNotAfterToday(v, 'Installation date'))),
  body('expiryDate')
    .notEmpty()
    .withMessage('Expiry date is required')
    .custom((value, { req }) => {
      const result = validateExpiryAfterInstallation(value, req.body.installationDate);
      if (!result.valid) throw new Error(result.message);
      return true;
    }),
  body('status')
    .optional()
    .isIn(['ACTIVE', 'EXPIRED', 'MAINTENANCE', 'DECOMMISSIONED'])
    .withMessage('Invalid status'),
];

const maintenanceCreateRules = [
  uuidBodyField('extinguisherId'),
  body('actionTaken')
    .trim()
    .notEmpty()
    .withMessage('Action taken is required')
    .isLength({ min: 2, max: 500 })
    .withMessage('Action taken must be 2–500 characters'),
  body('maintenanceDate')
    .notEmpty()
    .withMessage('Maintenance date is required')
    .custom(custom((v) => validateDateNotAfterToday(v, 'Maintenance date'))),
];

const inspectionCompleteRules = [
  body('result')
    .trim()
    .notEmpty()
    .withMessage('Please select an inspection result')
    .isIn(['PASS', 'FAIL', 'NEEDS_MAINTENANCE'])
    .withMessage('Invalid inspection result'),
  body('notes').optional({ values: 'falsy' }).trim().isLength({ max: 2000 }).withMessage('Notes are too long'),
];

const cartAddRules = [
  uuidBodyField('extinguisherId'),
  body('quantity')
    .optional()
    .custom(custom((v) => validatePositiveInt(v ?? 1, { min: 1, max: 99, fieldLabel: 'Quantity' }))),
];

const cartUpdateRules = [
  body('quantity')
    .notEmpty()
    .withMessage('Quantity is required')
    .custom(custom((v) => validatePositiveInt(v, { min: 1, max: 99, fieldLabel: 'Quantity' }))),
];

const reportTypeQueryRules = [
  query('type')
    .notEmpty()
    .withMessage('Report type is required')
    .isIn(['inventory', 'inspections', 'compliance', 'maintenance'])
    .withMessage('Valid report type is required'),
];

const reportDownloadQueryRules = [
  ...reportTypeQueryRules,
  query('format')
    .notEmpty()
    .withMessage('Format is required')
    .isIn(['pdf', 'csv'])
    .withMessage('Format must be pdf or csv'),
];

module.exports = {
  emailField,
  passwordField,
  loginPasswordField,
  registerRules,
  loginRules,
  verifyOtpRules,
  resendOtpRules,
  forgotPasswordRules,
  resetPasswordRules,
  changePasswordRules,
  createUserRules,
  updateProfileRules,
  inspectionCreateRules,
  inspectionCompleteRules,
  extinguisherCreateRules,
  maintenanceCreateRules,
  cartAddRules,
  cartUpdateRules,
  reportTypeQueryRules,
  reportDownloadQueryRules,
  uuidParamField,
};
