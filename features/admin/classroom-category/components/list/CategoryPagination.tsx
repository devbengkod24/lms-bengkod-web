import { RiArrowLeftSLine, RiArrowRightSLine } from "@remixicon/react";
import type { CategoryPage } from "../../types";
import { categoryRange, visiblePages } from "../../utils/categoryPagination";

interface Props {
  pagination: CategoryPage;
  currentPage: number;
  count: number;
  setCurrentPage: (page: number) => void;
}

const button = "inline-grid size-8 place-items-center rounded-lg border border-line text-[13px] text-ink hover:bg-navy50 disabled:cursor-not-allowed disabled:opacity-40";

export function CategoryPagination({ pagination, currentPage, count, setCurrentPage }: Props) {
  const pages = pagination.total_pages;
  if (!pages) return null;
  return (
    <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3 text-[13px] text-slate-500 sm:px-5">
      <span>{categoryRange(pagination, count, currentPage)}</span>
      <nav aria-label="Halaman kategori kelas" className="flex flex-wrap items-center gap-1.5">
        <button type="button" className={button} aria-label="Halaman sebelumnya" disabled={currentPage <= 1}
          onClick={() => setCurrentPage(currentPage - 1)}><RiArrowLeftSLine size={16} aria-hidden /></button>
        {visiblePages(currentPage, pages).map((page, index) => page === null ? (
          <span key={`gap-${index}`}>…</span>
        ) : (
          <button type="button" key={page} aria-current={page === currentPage ? "page" : undefined}
            className={`${button} aria-[current=page]:border-navy800 aria-[current=page]:bg-navy800 aria-[current=page]:font-semibold aria-[current=page]:text-white`}
            onClick={() => setCurrentPage(page)}>{page}</button>
        ))}
        <button type="button" className={button} aria-label="Halaman berikutnya" disabled={currentPage >= pages}
          onClick={() => setCurrentPage(currentPage + 1)}><RiArrowRightSLine size={16} aria-hidden /></button>
      </nav>
    </footer>
  );
}
