const crypto = require('crypto');
const prisma = require('../config/database');
const { requireValidEmail } = require('../utils/email');
const { sendOtpEmail } = require('./email.service');

const OTP_EXPIRY_MINUTES = 10;

function generateOtpCode() {
  return crypto.randomInt(100000, 999999).toString();
}

async function createAndSendOtp(email, purpose, fullName = 'User') {
  const normalized = requireValidEmail(email);
  const code = generateOtpCode();
  const expiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);

  await prisma.emailOtp.deleteMany({ where: { email: normalized, purpose } });

  await prisma.emailOtp.create({
    data: { email: normalized, code, purpose, expiresAt },
  });

  await sendOtpEmail({ to: normalized, fullName, code, purpose });

  return { expiresAt, ...(process.env.NODE_ENV !== 'production' && { devOtp: code }) };
}

async function verifyOtp(email, code, purpose) {
  const normalized = requireValidEmail(email);
  const record = await prisma.emailOtp.findFirst({
    where: { email: normalized, purpose, code: String(code).trim() },
    orderBy: { createdAt: 'desc' },
  });

  if (!record) return { valid: false, error: 'Invalid verification code' };
  if (record.expiresAt < new Date()) {
    await prisma.emailOtp.delete({ where: { id: record.id } });
    return { valid: false, error: 'Verification code has expired' };
  }

  await prisma.emailOtp.deleteMany({ where: { email: normalized, purpose } });
  return { valid: true };
}

module.exports = { createAndSendOtp, verifyOtp, OTP_EXPIRY_MINUTES };
