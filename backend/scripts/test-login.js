require('dotenv').config();
const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');
const { generateSecurePassword } = require('../src/utils/password');
const { normalizeEmail } = require('../src/utils/email');
const { findUserByEmail } = require('../src/utils/userLookup');

const prisma = new PrismaClient();

(async () => {
  const testEmail = `logintest_${Date.now()}@test.com`;
  const plain = generateSecurePassword(12);
  const hash = await bcrypt.hash(plain, 12);

  const user = await prisma.user.create({
    data: {
      firstName: 'Test',
      lastName: 'User',
      email: normalizeEmail(testEmail),
      password: hash,
      role: 'USER',
    },
  });

  console.log('Created:', user.email);
  console.log('Plain password:', JSON.stringify(plain));

  const found = await findUserByEmail(testEmail);
  console.log('Found:', found?.email);
  console.log('bcrypt.compare:', await bcrypt.compare(plain, found.password));

  await prisma.user.delete({ where: { id: user.id } });

  const recent = await prisma.user.findMany({
    orderBy: { createdAt: 'desc' },
    take: 8,
    select: { email: true, role: true, isActive: true, password: true },
  });
  console.log('\nRecent users:');
  for (const u of recent) {
    console.log(
      u.email,
      u.role,
      'active:',
      u.isActive,
      'hashOk:',
      u.password?.startsWith('$2'),
      'hashLen:',
      u.password?.length
    );
  }

  await prisma.$disconnect();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
