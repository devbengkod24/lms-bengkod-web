import { RiArrowLeftSLine, RiArrowRightSLine } from "@remixicon/react";
import type { UserPaginationMeta } from "../../types";
import { formatUserRange, getVisiblePages } from "../../utils/userPagination";

interface Props {
  pagination: UserPaginationMeta;
  currentPage: number;
  count: number;
  unitLabel: string;
  setCurrentPage: (page: number) => void;
}

const pageBtn =
  "inline-grid size-8 place-items-center rounded-lg border border-line bg-white text-[13px] text-ink transition-colors hover:bg-navy50 disabled:cursor-not-allowed disabled:opacity-40";

export function UserPagination({
  pagination,
  currentPage,
  count,
  unitLabel,
  setCurrentPage,
}: Props) {
  const pages = pagination.total_pages;
  if (!pages) return null;

  return (
    <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3 text-[13px] text-muted-foreground sm:px-5">
      <span>{formatUserRange(pagination, count, currentPage, unitLabel)}</span>
      <nav aria-label={`Halaman ${unitLabel}`} className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          className={pageBtn}
          aria-label="Halaman sebelumnya"
          disabled={currentPage <= 1}
          onClick={() => setCurrentPage(currentPage - 1)}
        >
          <RiArrowLeftSLine size={16} aria-hidden />
        </button>
        {getVisiblePages(currentPage, pages).map((page, index) =>
          page === null ? (
            <span key={`gap-${index}`} className="px-1 text-muted-foreground">
              …
            </span>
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
          disabled={currentPage >= pages}
          onClick={() => setCurrentPage(currentPage + 1)}
        >
          <RiArrowRightSLine size={16} aria-hidden />
        </button>
      </nav>
    </footer>
  );
}
