
"use client";

import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";

import styles from "./pagination.module.css";

type PaginationProps = {
  currentPage: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  siblingCount?: number;
};

function getPageNumbers(
  currentPage: number,
  totalPages: number,
  siblingCount: number,
): (number | "...")[] {
  const totalVisible = siblingCount * 2 + 5;

  if (totalPages <= totalVisible) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const left = Math.max(2, currentPage - siblingCount);
  const right = Math.min(totalPages - 1, currentPage + siblingCount);

  const showLeftDots = left > 2;
  const showRightDots = right < totalPages - 1;

  if (!showLeftDots && showRightDots) {
    const leftRange = Array.from(
      { length: 3 + siblingCount * 2 },
      (_, index) => index + 1,
    );

    return [...leftRange, "...", totalPages];
  }

  if (showLeftDots && !showRightDots) {
    const rightRange = Array.from(
      { length: 3 + siblingCount * 2 },
      (_, index) => totalPages - (2 + siblingCount * 2) + index,
    );

    return [1, "...", ...rightRange];
  }

  const middleRange = Array.from(
    { length: right - left + 1 },
    (_, index) => left + index,
  );

  return [1, "...", ...middleRange, "...", totalPages];
}

export function Pagination({
  currentPage,
  totalItems,
  pageSize,
  onPageChange,
  siblingCount = 1,
}: PaginationProps) {
  const totalPages = Math.ceil(totalItems / pageSize);

  if (totalPages <= 1) return null;

  const safeCurrentPage = Math.min(Math.max(currentPage, 1), totalPages);
  const startItem = (safeCurrentPage - 1) * pageSize + 1;
  const endItem = Math.min(safeCurrentPage * pageSize, totalItems);

  const pages = getPageNumbers(
    safeCurrentPage,
    totalPages,
    siblingCount,
  );

  return (
    <nav className={styles.pagination} aria-label="Pagination">
      <div className={styles.summary}>
        Showing <strong>{startItem}–{endItem}</strong> of{" "}
        <strong>{totalItems}</strong>
      </div>

      <div className={styles.controls}>
        <button
          type="button"
          className={styles.pageButton}
          onClick={() => onPageChange(1)}
          disabled={safeCurrentPage === 1}
          aria-label="Go to first page"
        >
          <ChevronsLeft size={15} />
        </button>

        <button
          type="button"
          className={styles.pageButton}
          onClick={() => onPageChange(safeCurrentPage - 1)}
          disabled={safeCurrentPage === 1}
          aria-label="Go to previous page"
        >
          <ChevronLeft size={15} />
        </button>

        {pages.map((page, index) =>
          page === "..." ? (
            <span key={`dots-${index}`} className={styles.ellipsis}>
              ...
            </span>
          ) : (
            <button
              key={page}
              type="button"
              className={`${styles.pageButton} ${
                page === safeCurrentPage ? styles.activePage : ""
              }`}
              onClick={() => onPageChange(page)}
              aria-label={`Go to page ${page}`}
              aria-current={page === safeCurrentPage ? "page" : undefined}
            >
              {page}
            </button>
          ),
        )}

        <button
          type="button"
          className={styles.pageButton}
          onClick={() => onPageChange(safeCurrentPage + 1)}
          disabled={safeCurrentPage === totalPages}
          aria-label="Go to next page"
        >
          <ChevronRight size={15} />
        </button>

        <button
          type="button"
          className={styles.pageButton}
          onClick={() => onPageChange(totalPages)}
          disabled={safeCurrentPage === totalPages}
          aria-label="Go to last page"
        >
          <ChevronsRight size={15} />
        </button>
      </div>
    </nav>
  );
}
