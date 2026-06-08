'use client';

import Link from 'next/link';
import { useLanguage } from '@/lib/i18n/context';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
}

export default function Pagination({ currentPage, totalPages }: PaginationProps) {
  const { t } = useLanguage();

  if (totalPages <= 1) return null;

  // Genera el array de números de página a mostrar
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <div className="mt-12 flex items-center justify-center gap-2">
      {/* Botón anterior */}
      {currentPage > 1 ? (
        <Link
          href={`?page=${currentPage - 1}`}
          className="flex items-center gap-1 px-4 py-2 rounded-lg border border-nordic-dark/10 text-nordic-dark font-medium text-sm hover:border-mosque hover:text-mosque transition-all"
        >
          <span className="material-icons text-base">chevron_left</span>
          {t('pagination.prev')}
        </Link>
      ) : (
        <span className="flex items-center gap-1 px-4 py-2 rounded-lg border border-nordic-dark/5 text-nordic-dark/30 font-medium text-sm cursor-not-allowed">
          <span className="material-icons text-base">chevron_left</span>
          {t('pagination.prev')}
        </span>
      )}

      {/* Números de página */}
      <div className="flex items-center gap-1">
        {pages.map((page) => (
          <Link
            key={page}
            href={`?page=${page}`}
            className={`w-9 h-9 flex items-center justify-center rounded-lg text-sm font-medium transition-all ${
              page === currentPage
                ? 'bg-nordic-dark text-white shadow-sm'
                : 'border border-nordic-dark/10 text-nordic-muted hover:border-mosque hover:text-mosque'
            }`}
          >
            {page}
          </Link>
        ))}
      </div>

      {/* Botón siguiente */}
      {currentPage < totalPages ? (
        <Link
          href={`?page=${currentPage + 1}`}
          className="flex items-center gap-1 px-4 py-2 rounded-lg border border-nordic-dark/10 text-nordic-dark font-medium text-sm hover:border-mosque hover:text-mosque transition-all"
        >
          {t('pagination.next')}
          <span className="material-icons text-base">chevron_right</span>
        </Link>
      ) : (
        <span className="flex items-center gap-1 px-4 py-2 rounded-lg border border-nordic-dark/5 text-nordic-dark/30 font-medium text-sm cursor-not-allowed">
          {t('pagination.next')}
          <span className="material-icons text-base">chevron_right</span>
        </span>
      )}
    </div>
  );
}

