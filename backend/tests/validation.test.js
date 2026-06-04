const {
  validateEmail,
  validatePassword,
  validateName,
  validateOtpCode,
  validateUuid,
  validateDateNotAfterToday,
  validateDateNotBeforeToday,
  validateExpiryAfterInstallation,
} = require('../src/utils/validation');

describe('validateEmail', () => {
  it('accepts a valid email', () => {
    const result = validateEmail('user@tzwltd.com');
    expect(result.valid).toBe(true);
    expect(result.normalized).toBe('user@tzwltd.com');
  });

  it('rejects email without @', () => {
    const result = validateEmail('useratzwltd.com');
    expect(result.valid).toBe(false);
    expect(result.message).toMatch(/@/);
  });

  it('rejects multiple @ symbols', () => {
    const result = validateEmail('a@@b.com');
    expect(result.valid).toBe(false);
  });

  it('rejects empty email', () => {
    expect(validateEmail('').valid).toBe(false);
    expect(validateEmail(null).valid).toBe(false);
  });
});

describe('validatePassword', () => {
  it('accepts password meeting minimum length', () => {
    expect(validatePassword('Secret1').valid).toBe(true);
  });

  it('rejects short password', () => {
    const result = validatePassword('abc');
    expect(result.valid).toBe(false);
    expect(result.message).toMatch(/at least/i);
  });
});

describe('validateName', () => {
  it('accepts valid name', () => {
    expect(validateName('Aurore', 'First name').valid).toBe(true);
  });

  it('rejects digits in name', () => {
    expect(validateName('User123', 'First name').valid).toBe(false);
  });
});

describe('validateOtpCode', () => {
  it('accepts 6-digit code', () => {
    expect(validateOtpCode('123456').valid).toBe(true);
    expect(validateOtpCode('123456').value).toBe('123456');
  });

  it('rejects non-6-digit code', () => {
    expect(validateOtpCode('12345').valid).toBe(false);
  });
});

describe('validateUuid', () => {
  it('accepts valid UUID v4', () => {
    expect(validateUuid('550e8400-e29b-41d4-a716-446655440000').valid).toBe(true);
  });

  it('rejects invalid id', () => {
    expect(validateUuid('not-a-uuid').valid).toBe(false);
  });
});

describe('date validation', () => {
  const tomorrow = () => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().slice(0, 10);
  };

  it('rejects empty date', () => {
    expect(validateDateNotAfterToday('', 'Installation date').valid).toBe(false);
  });

  it('rejects installation date after today', () => {
    const result = validateDateNotAfterToday(tomorrow(), 'Installation date');
    expect(result.valid).toBe(false);
    expect(result.message).toMatch(/cannot be after today/i);
  });

  it('rejects maintenance date after today', () => {
    expect(validateDateNotAfterToday(tomorrow(), 'Maintenance date').valid).toBe(false);
  });

  it('rejects scheduled date before today', () => {
    const result = validateDateNotBeforeToday('2000-01-01', 'Scheduled date');
    expect(result.valid).toBe(false);
    expect(result.message).toMatch(/cannot be in the past/i);
  });

  it('requires expiry after installation', () => {
    expect(validateExpiryAfterInstallation('2024-01-01', '2024-06-01').valid).toBe(false);
  });
});
