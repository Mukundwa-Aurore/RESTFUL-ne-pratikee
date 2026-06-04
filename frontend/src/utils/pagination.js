/** Default page size for admin tables */
export const DEFAULT_PAGE_SIZE = 10;

/**
 * Build query string for paginated list APIs.
 */
export function buildListParams({ page = 1, limit = DEFAULT_PAGE_SIZE, ...filters } = {}) {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      params.set(key, String(value));
    }
  });
  return params.toString();
}

/**
 * Normalize pagination object from API response.
 */
export function normalizePagination(apiPagination, fallback = {}) {
  const page = apiPagination?.page ?? fallback.page ?? 1;
  const pages = Math.max(1, apiPagination?.pages ?? fallback.pages ?? 1);
  const total = apiPagination?.total ?? fallback.total ?? 0;
  const limit = apiPagination?.limit ?? fallback.limit ?? DEFAULT_PAGE_SIZE;
  return { page, pages, total, limit };
}
