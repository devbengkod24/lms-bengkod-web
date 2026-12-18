import { RiArrowLeftSLine, RiArrowRightSLine } from "@remixicon/react";
import { listRange, visiblePages } from "../../utils/pathCategoryList";

interface Props {
  currentPage: number;
  totalPages: number;
  pageSize: number;
  count: number;
  total: number;
  setCurrentPage: (page: number) => void;
}

const pageButton =
  "inline-grid size-8 cursor-pointer place-items-center rounded-lg border border-line bg-white text-[13px] text-ink transition-colors hover:bg-navy50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy700 disabled:cursor-not-allowed disabled:opacity-40";

export function PathCategoryFooter({ currentPage, totalPages, pageSize, count, total, setCurrentPage }: Props) {
  return (
    <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-5 py-3 text-[13px] text-slate-500">
      <span>{listRange(currentPage, pageSize, count, total)}</span>
      {totalPages > 1 && (
        <nav aria-label="Halaman kategori learning path" className="flex items-center gap-1.5">
          <button type="button" className={pageButton} aria-label="Halaman sebelumnya"
            disabled={currentPage <= 1} onClick={() => setCurrentPage(currentPage - 1)}>
            <RiArrowLeftSLine size={16} aria-hidden />
          </button>
          {visiblePages(currentPage, totalPages).map((page, index) => page === null ? (
            <span key={`gap-${index}`} aria-hidden>…</span>
          ) : (
            <button type="button" key={page} aria-current={page === currentPage ? "page" : undefined}
              onClick={() => setCurrentPage(page)}
              className={`${pageButton} aria-[current=page]:border-navy800 aria-[current=page]:bg-navy800 aria-[current=page]:font-semibold aria-[current=page]:text-white`}>
              {page}
            </button>
          ))}
          <button type="button" className={pageButton} aria-label="Halaman berikutnya"
            disabled={currentPage >= totalPages} onClick={() => setCurrentPage(currentPage + 1)}>
            <RiArrowRightSLine size={16} aria-hidden />
          </button>
        </nav>
      )}
    </footer>
  );
}
