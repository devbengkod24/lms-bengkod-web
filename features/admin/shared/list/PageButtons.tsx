"use client";

import { RiArrowLeftSLine, RiArrowRightSLine } from "@remixicon/react";

const pageBtn =
  "inline-grid size-8 place-items-center rounded-lg border border-line bg-white text-[13px] text-ink transition-colors hover:bg-navy50 disabled:cursor-not-allowed disabled:opacity-40";

function getPages(current: number, total: number): (number | null)[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages: (number | null)[] = [1];
  if (current > 3) pages.push(null);
  for (let p = Math.max(2, current - 1); p <= Math.min(total - 1, current + 1); p += 1) {
    pages.push(p);
  }
  if (current < total - 2) pages.push(null);
  pages.push(total);
  return pages;
}

interface Props {
  label: string;
  currentPage: number;
  totalPages: number;
  setCurrentPage: (page: number) => void;
}

export function PageButtons({ label, currentPage, totalPages, setCurrentPage }: Props) {
  return (
    <nav aria-label={label} className="flex flex-wrap items-center gap-1.5">
      <button
        type="button"
        className={pageBtn}
        aria-label="Halaman sebelumnya"
        disabled={currentPage <= 1}
        onClick={() => setCurrentPage(currentPage - 1)}
      >
        <RiArrowLeftSLine size={16} aria-hidden />
      </button>
      {getPages(currentPage, totalPages).map((page, idx) =>
        page === null ? (
          <span key={`gap-${idx}`} className="px-1 text-muted-foreground">…</span>
        ) : (
          <button
            type="button"
            key={page}
            aria-current={page === currentPage ? "page" : undefined}
            className={`${pageBtn} aria-[current=page]:border-navy800 aria-[current=page]:bg-navy800 aria-[current=page]:font-semibold aria-[current=page]:text-white`}
            onClick={() => setCurrentPage(page)}
          >
            {page}
          </button>
        ),
      )}
      <button
        type="button"
        className={pageBtn}
        aria-label="Halaman berikutnya"
        disabled={currentPage >= totalPages}
        onClick={() => setCurrentPage(currentPage + 1)}
      >
        <RiArrowRightSLine size={16} aria-hidden />
      </button>
    </nav>
  );
}
