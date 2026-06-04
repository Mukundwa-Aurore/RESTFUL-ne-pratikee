import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';

const MAX_VISIBLE = 7;

/**
 * Returns page numbers to render (1-based), with null for ellipsis gaps.
 */
export function getVisiblePages(current, totalPages, maxVisible = MAX_VISIBLE) {
  if (totalPages <= maxVisible) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const pages = new Set([1, totalPages, current, current - 1, current + 1]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= totalPages).sort((a, b) => a - b);
  const result = [];

  for (let i = 0; i < sorted.length; i += 1) {
    if (i > 0 && sorted[i] - sorted[i - 1] > 1) {
      result.push(null);
    }
    result.push(sorted[i]);
  }

  return result;
}

/**
 * @param {object} props
 * @param {number} props.page - Current page (1-based)
 * @param {number} props.pages - Total pages
 * @param {number} [props.total] - Total item count
 * @param {number} [props.limit] - Items per page
 * @param {(page: number) => void} props.onPageChange
 */
const Pagination = ({ page, pages, total, limit, onPageChange }) => {
  if (!pages || pages <= 1) return null;

  const visible = getVisiblePages(page, pages);
  const start = total != null && limit ? (page - 1) * limit + 1 : null;
  const end = total != null && limit ? Math.min(page * limit, total) : null;

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
      {total != null && start != null && (
        <p className="text-sm text-ink-muted dark:text-gray-400 order-2 sm:order-1">
          Showing <span className="font-semibold text-ink dark:text-gray-200">{start}</span>
          –<span className="font-semibold text-ink dark:text-gray-200">{end}</span> of{' '}
          <span className="font-semibold text-ink dark:text-gray-200">{total}</span>
        </p>
      )}

      <nav
        className="flex items-center justify-center gap-1 order-1 sm:order-2"
        aria-label="Pagination"
      >
        <button
          type="button"
          onClick={() => onPageChange(Math.max(1, page - 1))}
          disabled={page <= 1}
          className="btn-ghost p-2 disabled:opacity-40"
          aria-label="Previous page"
        >
          <FiChevronLeft className="w-4 h-4" />
        </button>

        {visible.map((p, idx) =>
          p === null ? (
            <span key={`ellipsis-${idx}`} className="px-2 text-ink-subtle select-none">
              …
            </span>
          ) : (
            <button
              key={p}
              type="button"
              onClick={() => onPageChange(p)}
              className={`min-w-[2.25rem] h-9 rounded-lg text-sm font-semibold transition-colors ${
                page === p
                  ? 'bg-primary-700 text-white'
                  : 'bg-white dark:bg-gray-800 border border-border dark:border-gray-600 text-ink-muted dark:text-gray-300 hover:bg-surface-container dark:hover:bg-gray-700'
              }`}
              aria-current={page === p ? 'page' : undefined}
            >
              {p}
            </button>
          )
        )}

        <button
          type="button"
          onClick={() => onPageChange(Math.min(pages, page + 1))}
          disabled={page >= pages}
          className="btn-ghost p-2 disabled:opacity-40"
          aria-label="Next page"
        >
          <FiChevronRight className="w-4 h-4" />
        </button>
      </nav>
    </div>
  );
};

export default Pagination;
