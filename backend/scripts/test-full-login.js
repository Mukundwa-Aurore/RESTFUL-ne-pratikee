require('dotenv').config();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');
const { generateSecurePassword } = require('../src/utils/password');
const { normalizeEmail } = require('../src/utils/email');
const { findUserByEmail } = require('../src/utils/userLookup');

const prisma = new PrismaClient();

async function simulateLogin(email, password) {
  const normalized = normalizeEmail(email);
  const user = await findUserByEmail(normalized);
  if (!user) return { ok: false, step: 'user not found', email: normalized };
  if (!user.isActive) return { ok: false, step: 'inactive' };
  const valid = await bcrypt.compare(password, user.password);
  if (!valid) return { ok: false, step: 'password mismatch' };
  const token = jwt.sign({ userId: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '24h' });
  return { ok: true, token, userId: user.id, role: user.role };
}

async function simulateProfile(token) {
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        role: true,
        phone: true,
        themePreference: true,
        isActive: true,
      },
    });
    if (!user) return { ok: false, step: 'profile user missing' };
    return { ok: true, user };
  } catch (e) {
    return { ok: false, step: 'profile error', message: e.message };
  }
}

(async () => {
  const plain = generateSecurePassword(12);
  const email = `verify_${Date.now()}@test.com`;
  const hash = await bcrypt.hash(plain, 12);

  await prisma.user.create({
    data: {
      firstName: 'Verify',
      lastName: 'Login',
      email: normalizeEmail(email),
      password: hash,
      role: 'INSPECTOR',
    },
  });

  console.log('=== Simulated admin-created user ===');
  console.log('Email:', email);
  console.log('Password:', plain);

  const login = await simulateLogin(email, plain);
  console.log('Login:', login);

  if (login.ok) {
    const profile = await simulateProfile(login.token);
    console.log('Profile:', profile);
  }

  // Test with trailing space (common copy-paste issue)
  const loginSpace = await simulateLogin(email, plain + ' ');
  console.log('Login with trailing space:', loginSpace);

  await prisma.user.deleteMany({ where: { email: normalizeEmail(email) } });
  await prisma.$disconnect();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
