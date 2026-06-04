const { authorize } = require('../src/middleware/auth');

function mockRes() {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
}

describe('authorize middleware', () => {
  it('allows user with matching role', () => {
    const req = { user: { role: 'ADMIN' } };
    const res = mockRes();
    const next = jest.fn();

    authorize('ADMIN')(req, res, next);

    expect(next).toHaveBeenCalled();
    expect(res.status).not.toHaveBeenCalled();
  });

  it('denies user without matching role', () => {
    const req = { user: { role: 'USER' } };
    const res = mockRes();
    const next = jest.fn();

    authorize('ADMIN')(req, res, next);

    expect(next).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(403);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ success: false })
    );
  });

  it('allows when role is one of several', () => {
    const req = { user: { role: 'INSPECTOR' } };
    const res = mockRes();
    const next = jest.fn();

    authorize('ADMIN', 'INSPECTOR')(req, res, next);

    expect(next).toHaveBeenCalled();
  });

  it('blocks INSPECTOR from ADMIN-only extinguisher create', () => {
    const req = { user: { role: 'INSPECTOR' } };
    const res = mockRes();
    const next = jest.fn();

    authorize('ADMIN')(req, res, next);

    expect(res.status).toHaveBeenCalledWith(403);
  });
});
