const { parsePagination } = require('../src/utils/pagination');

describe('parsePagination', () => {
  it('uses defaults', () => {
    const { page, limit, skip } = parsePagination({});
    expect(page).toBe(1);
    expect(limit).toBe(10);
    expect(skip).toBe(0);
  });

  it('caps limit at maxLimit', () => {
    const { limit } = parsePagination({ limit: '500' }, { maxLimit: 100 });
    expect(limit).toBe(100);
  });

  it('builds meta with pages', () => {
    const { meta } = parsePagination({ page: '2', limit: '10' });
    expect(meta(25)).toEqual({ page: 2, limit: 10, total: 25, pages: 3 });
  });
});
