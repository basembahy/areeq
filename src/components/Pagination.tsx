'use client';

import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useLanguage } from './LanguageContext';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  totalItems?: number;
  onPageChange: (page: number) => void;
}

export default function Pagination({
  currentPage,
  totalPages,
  totalItems,
  onPageChange,
}: PaginationProps) {
  const { lang, t, isRtl } = useLanguage();

  if (totalPages <= 1) return null;

  const pages: (number | 'ellipsis')[] = [];
  for (let p = 1; p <= totalPages; p++) {
    if (
      p === 1 ||
      p === totalPages ||
      (p >= currentPage - 1 && p <= currentPage + 1)
    ) {
      pages.push(p);
    } else if (pages[pages.length - 1] !== 'ellipsis') {
      pages.push('ellipsis');
    }
  }

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-8 border-t border-gold/15">
      <p className="text-xs text-sand">
        {t.pageOf} {currentPage} {t.of} {totalPages}
        {typeof totalItems === 'number'
          ? lang === 'ar'
            ? ` (${totalItems} عنصر)`
            : ` (${totalItems} items)`
          : ''}
      </p>

      <nav className="flex flex-wrap items-center justify-center gap-1.5" aria-label="Pagination">
        <button
          type="button"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(currentPage - 1)}
          className="inline-flex items-center gap-1 px-3 py-2 rounded-md border border-gold/20 bg-velvet text-xs text-ivory hover:border-gold disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
        >
          {isRtl ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          <span>{t.prev}</span>
        </button>

        {pages.map((entry, idx) =>
          entry === 'ellipsis' ? (
            <span key={`e-${idx}`} className="px-2 text-xs text-sand">
              ...
            </span>
          ) : (
            <button
              key={entry}
              type="button"
              onClick={() => onPageChange(entry)}
              aria-current={entry === currentPage ? 'page' : undefined}
              className={`min-w-[36px] h-9 px-2.5 rounded-md text-xs font-medium border transition-colors ${
                entry === currentPage
                  ? 'bg-gold text-obsidian border-gold font-semibold'
                  : 'bg-velvet text-ivory/85 border-gold/20 hover:border-gold/60'
              }`}
            >
              {entry}
            </button>
          )
        )}

        <button
          type="button"
          disabled={currentPage >= totalPages}
          onClick={() => onPageChange(currentPage + 1)}
          className="inline-flex items-center gap-1 px-3 py-2 rounded-md border border-gold/20 bg-velvet text-xs text-ivory hover:border-gold disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
        >
          <span>{t.next}</span>
          {isRtl ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
        </button>
      </nav>
    </div>
  );
}
