const crypto = require('crypto');

// Avoid ambiguous chars (0/O, 1/l/I) and special symbols that break copy-paste from email/HTML
const EMAIL_SAFE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';

/**
 * Password safe to deliver via email — alphanumeric only, high entropy.
 * Special-character passwords from email often fail login due to copy/paste/HTML issues.
 */
function generateSecurePassword(length = 14) {
  const bytes = crypto.randomBytes(length);
  return Array.from(bytes, (b) => EMAIL_SAFE_CHARS[b % EMAIL_SAFE_CHARS.length]).join('');
}

function sanitizePasswordInput(password) {
  if (password == null) return '';
  return String(password).trim();
}

module.exports = { generateSecurePassword, sanitizePasswordInput };
