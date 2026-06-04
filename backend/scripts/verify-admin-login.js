/**
 * Verifies admin-created user login end-to-end via HTTP API.
 * Usage: node scripts/verify-admin-login.js
 * Requires backend running on port 5000.
 */
require('dotenv').config();
const http = require('http');

function request(method, path, body, token) {
  return new Promise((resolve, reject) => {
    const data = body ? JSON.stringify(body) : null;
    const req = http.request(
      {
        hostname: 'localhost',
        port: process.env.PORT || 5000,
        path,
        method,
        headers: {
          'Content-Type': 'application/json',
          ...(data && { 'Content-Length': Buffer.byteLength(data) }),
          ...(token && { Authorization: `Bearer ${token}` }),
        },
      },
      (res) => {
        let b = '';
        res.on('data', (c) => (b += c));
        res.on('end', () => {
          try {
            resolve({ status: res.statusCode, body: JSON.parse(b || '{}') });
          } catch {
            resolve({ status: res.statusCode, body: b });
          }
        });
      }
    );
    req.on('error', reject);
    if (data) req.write(data);
    req.end();
  });
}

(async () => {
  const adminLogin = await request('POST', '/api/auth/login', {
    email: 'mukundwaa35@gmail.com',
    password: 'mukundwaa35',
  });
  if (adminLogin.status !== 200) {
    console.error('Admin login failed — is the server running?', adminLogin);
    process.exit(1);
  }
  const adminToken = adminLogin.body.data.token;

  const testEmail = `verifyapi_${Date.now()}@test.com`;
  const create = await request(
    'POST',
    '/api/users/create',
    { firstName: 'API', lastName: 'Test', email: testEmail, role: 'USER' },
    adminToken
  );

  if (create.status !== 201) {
    console.error('Create user failed', create);
    process.exit(1);
  }

  const tempPassword = create.body.devCredentials?.temporaryPassword;
  if (!tempPassword) {
    console.error('No devCredentials in response (set NODE_ENV=development)');
    process.exit(1);
  }

  console.log('Created user:', testEmail);
  console.log('Password:', tempPassword);

  const userLogin = await request('POST', '/api/auth/login', {
    email: testEmail,
    password: tempPassword,
  });
  console.log('Login status:', userLogin.status, userLogin.body.message || userLogin.body.error);

  const userLoginSpace = await request('POST', '/api/auth/login', {
    email: testEmail,
    password: `${tempPassword} `,
  });
  console.log('Login with trailing space:', userLoginSpace.status, userLoginSpace.body.message || userLoginSpace.body.error);

  if (userLogin.status === 200) {
    const profile = await request('GET', '/api/users/profile', null, userLogin.body.data.token);
    console.log('Profile status:', profile.status);
    console.log('VERIFIED: Admin-created user can log in.');
  } else {
    console.error('FAILED: Login did not succeed');
    process.exit(1);
  }
})().catch((e) => {
  console.error('Error:', e.message);
  process.exit(1);
});
