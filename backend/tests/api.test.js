const request = require('supertest');
const app = require('../src/app');

describe('GET /api/health', () => {
  it('returns OK status', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('OK');
  });
});

describe('POST /api/auth/login validation', () => {
  it('returns 400 when email has no @', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'invalidemail', password: 'password1' });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('returns 400 when password is missing', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'user@tzwltd.com' });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });
});

describe('POST /api/auth/register validation', () => {
  it('returns 400 for invalid email format', async () => {
    const res = await request(app).post('/api/auth/register').send({
      firstName: 'Test',
      lastName: 'User',
      email: 'bad',
      password: 'password1',
    });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('returns 400 when required register fields are empty', async () => {
    const res = await request(app).post('/api/auth/register').send({
      firstName: '',
      lastName: '',
      email: '',
      password: '',
    });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });
});

describe('POST /api/extinguishers date validation', () => {
  it('returns 401 without token before date rules apply', async () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const future = tomorrow.toISOString().slice(0, 10);

    const res = await request(app).post('/api/extinguishers').send({
      serialNumber: 'FE-1',
      location: 'A',
      type: 'CO2',
      size: 'LB_5',
      installationDate: future,
      expiryDate: '2030-01-01',
    });

    expect(res.status).toBe(401);
  });
});

describe('Protected routes without token', () => {
  it('returns 401 for POST /api/extinguishers', async () => {
    const res = await request(app).post('/api/extinguishers').send({
      serialNumber: 'FE-TEST-001',
      location: 'Building A',
      type: 'CO2',
      size: 'LB_5',
      installationDate: '2024-01-01',
      expiryDate: '2026-01-01',
    });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('returns 401 for GET /api/users', async () => {
    const res = await request(app).get('/api/users');
    expect(res.status).toBe(401);
  });

  it('returns 401 for GET /api/cart', async () => {
    const res = await request(app).get('/api/cart');
    expect(res.status).toBe(401);
  });
});
