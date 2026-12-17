export function NotificationPagination({ page, totalPages, onPageChange }: {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}) {
  const firstPage = Math.max(1, Math.min(page - 1, totalPages - 2));
  const pages = Array.from({ length: Math.min(totalPages, 3) }, (_, index) => firstPage + index);
  const control = "inline-flex h-8 items-center justify-center rounded-lg border border-line bg-surface px-3 text-xs font-medium text-text hover:bg-navy50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy700 disabled:cursor-not-allowed disabled:opacity-50";

  return (
    <nav aria-label="Halaman notifikasi" className="flex flex-wrap items-center justify-between gap-2">
      <p role="status" className="text-xs text-muted-foreground">Halaman {page} dari {totalPages}</p>
      <div className="flex flex-wrap items-center gap-1.5">
        <button type="button" className={control} disabled={page === 1} onClick={() => onPageChange(page - 1)}>
          Sebelumnya
        </button>
        {pages.map((number) => (
          <button key={number} type="button" aria-label={`Halaman ${number}`} aria-current={number === page ? "page" : undefined}
            onClick={() => onPageChange(number)}
            className="grid size-8 shrink-0 place-items-center rounded-lg border border-line bg-surface text-xs font-medium text-text hover:bg-navy50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy700 aria-[current=page]:border-navy800 aria-[current=page]:bg-navy800 aria-[current=page]:text-white">
            {number}
          </button>
        ))}
        <button type="button" className={control} disabled={page === totalPages} onClick={() => onPageChange(page + 1)}>
          Berikutnya
        </button>
      </div>
    </nav>
  );
}
