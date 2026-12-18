"use client";

import { RiArrowLeftSLine, RiArrowRightSLine } from "@remixicon/react";
import Modal from "@/features/shared/components/Modal";
import type { ImageAssetItem } from "../types";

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

interface ImageAssetPaginationProps {
  currentPage: number;
  totalPages: number;
  total: number;
  count: number;
  start: number;
  end: number;
  onPageChange: (page: number) => void;
}

export function ImageAssetPagination({
  currentPage,
  totalPages,
  total,
  count,
  start,
  end,
  onPageChange,
}: ImageAssetPaginationProps) {
  if (totalPages <= 0) return null;

  return (
    <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3 text-[13px] text-muted-foreground sm:px-5">
      <span>{count ? `Menampilkan ${start}–${end} dari ${total} berkas` : "Menampilkan 0 berkas"}</span>
      <nav aria-label="Halaman Aset Gambar" className="flex flex-wrap items-center gap-1.5">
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

interface DeleteImageAssetModalProps {
  item: ImageAssetItem | null;
  isDeleting: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export function DeleteImageAssetModal({
  item,
  isDeleting,
  onClose,
  onConfirm,
}: DeleteImageAssetModalProps) {
  return (
    <Modal isOpen={!!item} onClose={onClose} title="Konfirmasi Hapus">
      <p className="pt-4 !text-sm text-text">
        Apakah Anda yakin ingin menghapus aset gambar{" "}
        <strong className="font-semibold text-ink">{item?.title}</strong>?
      </p>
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
          className="h-[38px] rounded-lg bg-danger px-4 font-semibold text-white hover:opacity-90 disabled:opacity-50"
        >
          {isDeleting ? "Menghapus..." : "Hapus"}
        </button>
      </div>
    </Modal>
  );
}
