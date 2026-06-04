const { validateEmail } = require('./validation');

/**
 * Normalize email after validation — rejects invalid addresses.
 */
function normalizeEmail(email) {
  const result = validateEmail(email);
  if (!result.valid) return '';
  return result.normalized;
}

/**
 * Normalize or throw — use in controllers when validation middleware may be skipped.
 */
function requireValidEmail(email) {
  const result = validateEmail(email);
  if (!result.valid) {
    const err = new Error(result.message);
    err.statusCode = 400;
    throw err;
  }
  return result.normalized;
}

module.exports = { normalizeEmail, requireValidEmail, validateEmail };
