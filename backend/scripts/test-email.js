require('dotenv').config();
const { sendAdminPasswordResetEmail, isSmtpConfigured } = require('../src/services/email.service');

(async () => {
  console.log('SMTP configured:', isSmtpConfigured());
  const to = process.env.SMTP_TEST_TO || process.env.SMTP_USER;
  if (!to) {
    console.log('Set SMTP_TEST_TO or SMTP_USER in .env to test');
    process.exit(1);
  }

  const result = await sendAdminPasswordResetEmail({
    to,
    fullName: 'Test User',
    role: 'USER',
    temporaryPassword: 'TestPass12345678',
  });

  console.log('Result:', result);
})().catch((e) => {
  console.error('FAILED:', e.message);
  process.exit(1);
});
