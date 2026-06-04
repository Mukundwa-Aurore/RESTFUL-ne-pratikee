const swaggerSpec = require('../src/config/swagger');

const REQUIRED_PATHS = [
  '/api/health',
  '/api/auth/register',
  '/api/auth/login',
  '/api/auth/verify-otp',
  '/api/auth/forgot-password',
  '/api/auth/reset-password',
  '/api/users/profile',
  '/api/users/create',
  '/api/users/{id}/reset-password',
  '/api/extinguishers',
  '/api/inspections',
  '/api/maintenance',
  '/api/reports/dashboard',
  '/api/reports/export/download',
  '/api/notifications',
  '/api/orders/catalog',
  '/api/orders/my',
  '/api/cart',
  '/api/activity-logs',
];

describe('OpenAPI specification', () => {
  it('defines openapi 3.0', () => {
    expect(swaggerSpec.openapi).toMatch(/^3\.0/);
  });

  it('documents all major API path groups', () => {
    const paths = Object.keys(swaggerSpec.paths || {});
    for (const required of REQUIRED_PATHS) {
      expect(paths).toContain(required);
    }
  });

  it('documents extinguisher POST as Admin only (not Inspector)', () => {
    const post = swaggerSpec.paths['/api/extinguishers']?.post;
    expect(post).toBeDefined();
    expect(post.summary).toMatch(/Admin only/i);
    expect(post.summary).not.toMatch(/Inspector/i);
  });

  it('includes LB_2_5 in extinguisher size enum', () => {
    const enumValues = postSizeEnum(swaggerSpec) || [];
    expect(enumValues).toContain('LB_2_5');
  });

  it('registers Authentication and Activity Logs tags', () => {
    const tagNames = (swaggerSpec.tags || []).map((t) => t.name);
    expect(tagNames).toContain('Authentication');
    expect(tagNames).toContain('Activity Logs');
  });
});

function postSizeEnum(spec) {
  return spec.paths['/api/extinguishers']?.post?.requestBody?.content?.['application/json']
    ?.schema?.properties?.size?.enum;
}
