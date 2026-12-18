"use client";

import type { ReactNode } from "react";
import { RiArrowLeftSLine, RiArrowRightSLine } from "@remixicon/react";
import Modal from "@/features/shared/components/Modal";

const PAGE_BTN =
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

interface ActivityLogPaginationProps {
  currentPage: number;
  totalPages: number;
  total: number;
  count: number;
  start: number;
  end: number;
  onPageChange: (page: number) => void;
}

export function ActivityLogPagination({
  currentPage,
  totalPages,
  total,
  count,
  start,
  end,
  onPageChange,
}: ActivityLogPaginationProps) {
  if (totalPages <= 0) return null;

  return (
    <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3 text-[13px] text-muted-foreground sm:px-5">
      <span>{count ? `Menampilkan ${start}–${end} dari ${total} data` : "Menampilkan 0 data"}</span>
      <nav aria-label="Halaman Log Aktivitas" className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          className={PAGE_BTN}
          aria-label="Halaman sebelumnya"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(currentPage - 1)}
        >
          <RiArrowLeftSLine size={16} aria-hidden />
        </button>
        {getPages(currentPage, totalPages).map((page, idx) =>
          page === null ? (
            <span key={`gap-${idx}`} className="px-1 text-muted-foreground">
              …
            </span>
          ) : (
            <button
              type="button"
              key={page}
              aria-current={page === currentPage ? "page" : undefined}
              className={`${PAGE_BTN} aria-[current=page]:border-navy800 aria-[current=page]:bg-navy800 aria-[current=page]:font-semibold aria-[current=page]:text-white`}
              onClick={() => onPageChange(page)}
            >
              {page}
            </button>
          ),
        )}
        <button
          type="button"
          className={PAGE_BTN}
          aria-label="Halaman berikutnya"
          disabled={currentPage >= totalPages}
          onClick={() => onPageChange(currentPage + 1)}
        >
          <RiArrowRightSLine size={16} aria-hidden />
        </button>
      </nav>
    </footer>
  );
}

interface ConfirmDeleteModalProps {
  isOpen: boolean;
  title: string;
  confirmLabel: string;
  isDeleting: boolean;
  onClose: () => void;
  onConfirm: () => void;
  children: ReactNode;
}

export function ConfirmDeleteModal({
  isOpen,
  title,
  confirmLabel,
  isDeleting,
  onClose,
  onConfirm,
  children,
}: ConfirmDeleteModalProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title}>
      <p className="pt-4 !text-sm text-text">{children}</p>
      <div className="mt-5 flex justify-end gap-2 text-[13px]">
        <button
          type="button"
          onClick={onClose}
          disabled={isDeleting}
          className="h-[38px] rounded-lg border border-lineStrong bg-white px-4 text-text hover:bg-navy50 disabled:opacity-50"
        >
          Batal
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={isDeleting}
          className="h-[38px] rounded-lg bg-red-500 px-4 font-semibold text-white hover:bg-red-600 disabled:opacity-50"
        >
          {isDeleting ? "Menghapus..." : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
