jest.mock('../src/utils/userLookup');
jest.mock('../src/services/otp.service', () => ({
  createAndSendOtp: jest.fn(),
  verifyOtp: jest.fn(),
  OTP_EXPIRY_MINUTES: 10,
}));
jest.mock('../src/services/activityLog.service', () => ({
  logActivity: jest.fn().mockResolvedValue(undefined),
}));
jest.mock('../src/config/database', () => ({
  user: {
    update: jest.fn().mockResolvedValue({ id: 'user-1' }),
  },
}));

const request = require('supertest');
const { findUserByEmail } = require('../src/utils/userLookup');
const { createAndSendOtp, verifyOtp } = require('../src/services/otp.service');
const prisma = require('../src/config/database');
const app = require('../src/app');

describe('Password reset (OTP flow)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /api/auth/forgot-password', () => {
    it('returns 404 and does not send OTP when email is not registered', async () => {
      findUserByEmail.mockResolvedValue(null);

      const res = await request(app)
        .post('/api/auth/forgot-password')
        .send({ email: 'unknown@tzwltd.com' });

      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
      expect(res.body.error).toMatch(/no account found/i);
      expect(createAndSendOtp).not.toHaveBeenCalled();
    });

    it('returns 403 when account is deactivated', async () => {
      findUserByEmail.mockResolvedValue({
        id: 'u1',
        email: 'user@tzwltd.com',
        firstName: 'Test',
        lastName: 'User',
        isActive: false,
      });

      const res = await request(app)
        .post('/api/auth/forgot-password')
        .send({ email: 'user@tzwltd.com' });

      expect(res.status).toBe(403);
      expect(createAndSendOtp).not.toHaveBeenCalled();
    });

    it('sends PASSWORD_RESET OTP when user exists', async () => {
      findUserByEmail.mockResolvedValue({
        id: 'u1',
        email: 'user@tzwltd.com',
        firstName: 'Test',
        lastName: 'User',
        isActive: true,
      });
      createAndSendOtp.mockResolvedValue({ devOtp: '482910' });

      const res = await request(app)
        .post('/api/auth/forgot-password')
        .send({ email: 'user@tzwltd.com' });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(createAndSendOtp).toHaveBeenCalledWith(
        'user@tzwltd.com',
        'PASSWORD_RESET',
        'Test User'
      );
      expect(res.body.data.devOtp).toBe('482910');
    });
  });

  describe('POST /api/auth/reset-password', () => {
    it('returns 400 when passwords do not match', async () => {
      const res = await request(app).post('/api/auth/reset-password').send({
        email: 'user@tzwltd.com',
        code: '123456',
        newPassword: 'newpass1',
        confirmPassword: 'newpass2',
      });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('returns 400 when OTP is invalid', async () => {
      findUserByEmail.mockResolvedValue({
        id: 'u1',
        email: 'user@tzwltd.com',
        isActive: true,
      });
      verifyOtp.mockResolvedValue({ valid: false, error: 'Invalid verification code' });

      const res = await request(app).post('/api/auth/reset-password').send({
        email: 'user@tzwltd.com',
        code: '000000',
        newPassword: 'newpass1',
        confirmPassword: 'newpass1',
      });

      expect(res.status).toBe(400);
      expect(res.body.error).toMatch(/invalid verification code/i);
      expect(prisma.user.update).not.toHaveBeenCalled();
    });

    it('updates password when OTP is valid', async () => {
      findUserByEmail.mockResolvedValue({
        id: 'u1',
        email: 'user@tzwltd.com',
        isActive: true,
      });
      verifyOtp.mockResolvedValue({ valid: true });

      const res = await request(app).post('/api/auth/reset-password').send({
        email: 'user@tzwltd.com',
        code: '123456',
        newPassword: 'newpass1',
        confirmPassword: 'newpass1',
      });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(verifyOtp).toHaveBeenCalledWith('user@tzwltd.com', '123456', 'PASSWORD_RESET');
      expect(prisma.user.update).toHaveBeenCalled();
    });
  });

  describe('POST /api/auth/resend-otp (PASSWORD_RESET)', () => {
    it('returns 404 for unknown email', async () => {
      findUserByEmail.mockResolvedValue(null);

      const res = await request(app).post('/api/auth/resend-otp').send({
        email: 'ghost@tzwltd.com',
        purpose: 'PASSWORD_RESET',
      });

      expect(res.status).toBe(404);
    });
  });
});
