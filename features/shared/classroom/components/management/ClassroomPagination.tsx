"use client";

import { RiArrowLeftSLine, RiArrowRightSLine } from "@remixicon/react";
import type { useClassroomList } from "../../hooks/useClassroomList";
import { pageNumbers } from "../../utils/classroomList";

const button = "inline-flex size-8 items-center justify-center rounded-md border border-line text-xs hover:bg-navy50 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-300";

export function ClassroomPagination({ pagination, offset, count, total }: {
  pagination: ReturnType<typeof useClassroomList>["pagination"];
  offset: number;
  count: number;
  total?: number;
}) {
  const { currentPage, totalPages, pageSize, setPageSize, setCurrentPage } = pagination;
  return (
    <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-5 py-3 text-xs text-slate-500">
      <div className="flex flex-wrap items-center gap-3">
        <span>
          Menampilkan {count ? `${offset + 1}–${offset + count}` : 0}{total != null && ` dari ${total}`} kelas
        </span>
        <select aria-label="Jumlah kelas per halaman" value={pageSize}
          onChange={(event) => { setPageSize(Number(event.target.value)); setCurrentPage(1); }}
          className="h-8 rounded-md border border-line bg-white px-2">
          {[10, 25, 50].map((size) => <option key={size} value={size}>{size} / halaman</option>)}
        </select>
      </div>
      <nav aria-label="Halaman daftar kelas" className="flex items-center gap-1.5 text-ink">
        <button type="button" className={button} aria-label="Halaman sebelumnya"
          disabled={currentPage <= 1} onClick={() => setCurrentPage(currentPage - 1)}>
          <RiArrowLeftSLine size={15} aria-hidden />
        </button>
        {pageNumbers(currentPage, totalPages).map((page, index) => page === null ? (
          <span key={`gap-${index}`} className="px-1">…</span>
        ) : (
          <button type="button" key={page} aria-label={`Halaman ${page}`}
            aria-current={page === currentPage ? "page" : undefined}
            className={`${button} aria-[current=page]:border-navy800 aria-[current=page]:bg-navy800 aria-[current=page]:font-semibold aria-[current=page]:text-white`}
            onClick={() => setCurrentPage(page)}>{page}</button>
        ))}
        <button type="button" className={button} aria-label="Halaman berikutnya"
          disabled={currentPage >= totalPages} onClick={() => setCurrentPage(currentPage + 1)}>
          <RiArrowRightSLine size={15} aria-hidden />
        </button>
      </nav>
    </footer>
  );
}
