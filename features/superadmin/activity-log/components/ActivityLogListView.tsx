"use client";

import {
  RiArrowLeftSLine,
  RiArrowRightSLine,
  RiDeleteBinLine,
  RiSearchLine,
} from "@remixicon/react";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Modal from "@/features/shared/components/Modal";
import { useActivityLogList } from "../hooks/useActivityLogList";
import { ActivityLogTable } from "./ActivityLogTable";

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

export function ActivityLogListView() {
  const {
    logs,
    pagination,
    isLoading,
    error,
    searchTerm,
    currentPage,
    setCurrentPage,
    handleSearchChange,
    selectedIds,
    toggleSelect,
    toggleSelectAll,
    refetch,
    logToDelete,
    isBulkDeleteOpen,
    isDeleting,
    openDeleteSingle,
    closeDeleteSingle,
    confirmDeleteSingle,
    openBulkDelete,
    closeBulkDelete,
    confirmDeleteBulk,
  } = useActivityLogList();

  const total = pagination?.total ?? logs.length;
  const perPage = pagination?.per_page ?? 10;
  const offset = ((pagination?.current_page ?? 1) - 1) * perPage;
  const start = logs.length ? offset + 1 : 0;
  const end = offset + logs.length;

  return (
    <section className="min-w-0 text-ink">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <label className="relative w-full sm:w-[260px]">
          <RiSearchLine
            size={16}
            aria-hidden
            className="absolute left-3 top-2.5 text-muted-foreground"
          />
          <input
            type="text"
            value={searchTerm}
            onChange={handleSearchChange}
            aria-label="Cari log aktifitas"
            placeholder="Cari log aktifitas"
            className="h-9 w-full rounded-lg border border-line bg-white pl-9 pr-3 text-sm text-ink outline-none placeholder:text-muted-foreground focus:border-navy700 focus:ring-2 focus:ring-navy100"
          />
        </label>

        <button
          type="button"
          onClick={openBulkDelete}
          className="inline-flex h-[38px] items-center gap-2 rounded-lg bg-red-500 px-4 text-[13px] font-semibold text-white transition-colors hover:bg-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
        >
          <RiDeleteBinLine size={16} aria-hidden />
          {selectedIds.length > 0 ? `Hapus Log (${selectedIds.length})` : "Hapus Log"}
        </button>
      </div>

      <div className="overflow-hidden rounded-xl border border-line bg-white">
        <ActivityLogTable
          logs={logs}
          isLoading={isLoading}
          error={error}
          selectedIds={selectedIds}
          onToggleSelect={toggleSelect}
          onToggleSelectAll={toggleSelectAll}
          onRetry={refetch}
          onDelete={openDeleteSingle}
        />

        {pagination && pagination.total_pages > 0 && (
          <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3 text-[13px] text-muted-foreground sm:px-5">
            <span>
              {logs.length ? `Menampilkan ${start}–${end} dari ${total} data` : "Menampilkan 0 data"}
            </span>
            <nav aria-label="Halaman Log Aktivitas" className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                className={pageBtn}
                aria-label="Halaman sebelumnya"
                disabled={currentPage <= 1}
                onClick={() => setCurrentPage(currentPage - 1)}
              >
                <RiArrowLeftSLine size={16} aria-hidden />
              </button>
              {getPages(currentPage, pagination.total_pages).map((page, idx) =>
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
                disabled={currentPage >= pagination.total_pages}
                onClick={() => setCurrentPage(currentPage + 1)}
              >
                <RiArrowRightSLine size={16} aria-hidden />
              </button>
            </nav>
          </footer>
        )}
      </div>

      <Modal isOpen={!!logToDelete} onClose={closeDeleteSingle} title="Konfirmasi Hapus">
        <p className="pt-4 !text-sm text-text">
          Apakah Anda yakin ingin menghapus log aktivitas milik{" "}
          <strong className="font-semibold text-ink">{logToDelete?.name}</strong>?
        </p>
        <div className="mt-5 flex justify-end gap-2 text-[13px]">
          <button
            type="button"
            onClick={closeDeleteSingle}
            disabled={isDeleting}
            className="h-[38px] rounded-lg border border-lineStrong bg-white px-4 text-text hover:bg-navy50 disabled:opacity-50"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={confirmDeleteSingle}
            disabled={isDeleting}
            className="h-[38px] rounded-lg bg-red-500 px-4 font-semibold text-white hover:bg-red-600 disabled:opacity-50"
          >
            {isDeleting ? "Menghapus..." : "Hapus"}
          </button>
        </div>
      </Modal>

      <Modal isOpen={isBulkDeleteOpen} onClose={closeBulkDelete} title="Konfirmasi Hapus Log">
        <p className="pt-4 !text-sm text-text">
          Apakah Anda yakin ingin menghapus{" "}
          <strong className="font-semibold text-ink">{selectedIds.length}</strong> log aktivitas
          yang dipilih?
        </p>
        <div className="mt-5 flex justify-end gap-2 text-[13px]">
          <button
            type="button"
            onClick={closeBulkDelete}
            disabled={isDeleting}
            className="h-[38px] rounded-lg border border-lineStrong bg-white px-4 text-text hover:bg-navy50 disabled:opacity-50"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={confirmDeleteBulk}
            disabled={isDeleting}
            className="h-[38px] rounded-lg bg-red-500 px-4 font-semibold text-white hover:bg-red-600 disabled:opacity-50"
          >
            {isDeleting ? "Menghapus..." : "Hapus Semua"}
          </button>
        </div>
      </Modal>

      <ToastContainer />
    </section>
  );
}
