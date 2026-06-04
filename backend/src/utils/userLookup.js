const prisma = require('../config/database');
const { normalizeEmail } = require('./email');

async function findUserByEmail(email) {
  const normalized = normalizeEmail(email);
  if (!normalized) return null;

  let user = await prisma.user.findUnique({ where: { email: normalized } });
  if (user) return user;

  user = await prisma.user.findFirst({
    where: { email: { equals: normalized, mode: 'insensitive' } },
  });

  return user;
}

module.exports = { findUserByEmail };
