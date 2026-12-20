import { RiArrowLeftSLine, RiArrowRightSLine } from "@remixicon/react";
import type { useDashboardPage } from "@/features/shared/teaching-dashboard";

type Props = ReturnType<typeof useDashboardPage>["pagination"] & { label: string };

export function PageControls({ currentPage, totalPages, setCurrentPage, label }: Props) {
  if (totalPages <= 1) return null;
  const first = Math.max(1, Math.min(currentPage - 1, totalPages - 2));
  const visible = Array.from({ length: Math.min(3, totalPages) }, (_, index) => first + index);
  const pages = Array.from(new Set([1, ...visible, totalPages]));
  const button = "grid size-8 place-items-center rounded-lg text-sm enabled:hover:bg-navy50 focus-visible:ring-2 focus-visible:ring-navy700 disabled:opacity-40";

  return (
    <nav aria-label={label} className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-4 py-3 text-muted-foreground sm:px-5">
      <span aria-live="polite" className="text-xs">Halaman {currentPage} dari {totalPages}</span>
      <div className="flex items-center gap-1">
        <button type="button" className={button} disabled={currentPage === 1}
          aria-label="Halaman sebelumnya" onClick={() => setCurrentPage(currentPage - 1)}>
          <RiArrowLeftSLine aria-hidden="true" className="size-5" />
        </button>
        {pages.map(page => (
          <button type="button" key={page} aria-label={`Halaman ${page}`} aria-current={currentPage === page ? "page" : undefined}
            className={`${button} ${currentPage === page ? "bg-navy50 font-semibold text-navy800" : ""}`}
            onClick={() => setCurrentPage(page)}>{page}</button>
        ))}
        <button type="button" className={button} disabled={currentPage === totalPages}
          aria-label="Halaman berikutnya" onClick={() => setCurrentPage(currentPage + 1)}>
          <RiArrowRightSLine aria-hidden="true" className="size-5" />
        </button>
      </div>
    </nav>
  );
}
