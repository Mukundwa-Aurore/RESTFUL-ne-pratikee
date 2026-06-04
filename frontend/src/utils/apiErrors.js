/**
 * Parse API error responses (validation arrays or single error string).
 */
export function getApiErrorMessage(error, fallback = 'Request failed') {
  const data = error?.response?.data;
  if (!data) return error?.message || fallback;
  if (typeof data.error === 'string' && data.error) return data.error;
  if (Array.isArray(data.errors) && data.errors.length > 0) {
    return data.errors.map((e) => e.message).join(' ');
  }
  return fallback;
}
