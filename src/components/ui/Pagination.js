'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({
  currentPage,
  totalPages,
  totalItems,
  pageSize,
  onPageChange,
}) {
  if (!totalPages || totalPages <= 1) return null;

  const start = (currentPage - 1) * pageSize + 1;
  const end = Math.min(totalItems, currentPage * pageSize);

  const pages = [];
  for (let i = 1; i <= totalPages; i += 1) {
    if (
      i === 1 ||
      i === totalPages ||
      Math.abs(i - currentPage) <= 1
    ) {
      pages.push(i);
    } else if (pages[pages.length - 1] !== '...') {
      pages.push('...');
    }
  }

  return (
    <div className="mt-10 sm:mt-12 pt-6 border-t border-surface-border flex flex-col sm:flex-row items-center justify-between gap-4">
      <p className="text-xs text-[#6b6e6a] tabular-nums">
        Showing <span className="font-medium text-[#111311]">{start}–{end}</span> of{' '}
        <span className="font-medium text-[#111311]">{totalItems}</span> cases
      </p>

      <nav
        aria-label="Pagination"
        className="flex items-center gap-1.5 sm:gap-2"
      >
        <button
          type="button"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1}
          aria-label="Previous page"
          className="w-9 h-9 rounded-full border border-[#d6d8d4] hover:border-forest hover:bg-sage-wash text-[#111311] flex items-center justify-center transition-colors disabled:opacity-35 disabled:hover:border-[#d6d8d4] disabled:hover:bg-transparent"
        >
          <ChevronLeft className="w-4 h-4 stroke-[1.8]" />
        </button>

        {pages.map((p, idx) =>
          p === '...' ? (
            <span
              key={`ellipsis-${idx}`}
              className="px-1.5 text-xs text-[#8a8e89] select-none"
            >
              …
            </span>
          ) : (
            <button
              key={p}
              type="button"
              onClick={() => onPageChange(p)}
              aria-current={p === currentPage ? 'page' : undefined}
              className={`min-w-[36px] h-9 px-2.5 rounded-full text-xs font-medium tabular-nums transition-all ${
                p === currentPage
                  ? 'bg-forest text-limepill shadow-sm'
                  : 'border border-transparent hover:border-[#d6d8d4] hover:bg-surface-card text-[#353a35]'
              }`}
            >
              {p}
            </button>
          )
        )}

        <button
          type="button"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPages}
          aria-label="Next page"
          className="w-9 h-9 rounded-full border border-[#d6d8d4] hover:border-forest hover:bg-sage-wash text-[#111311] flex items-center justify-center transition-colors disabled:opacity-35 disabled:hover:border-[#d6d8d4] disabled:hover:bg-transparent"
        >
          <ChevronRight className="w-4 h-4 stroke-[1.8]" />
        </button>
      </nav>
    </div>
  );
}
