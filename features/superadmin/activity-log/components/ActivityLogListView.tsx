"use client";

import { RiDeleteBinLine, RiSearchLine } from "@remixicon/react";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useActivityLogList } from "../hooks/useActivityLogList";
import { ActivityLogPagination, ConfirmDeleteModal } from "./ActivityLogFooter";
import { ActivityLogTable } from "./ActivityLogTable";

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

        {pagination && (
          <ActivityLogPagination
            currentPage={currentPage}
            totalPages={pagination.total_pages}
            total={total}
            count={logs.length}
            start={start}
            end={end}
            onPageChange={setCurrentPage}
          />
        )}
      </div>

      <ConfirmDeleteModal
        isOpen={!!logToDelete}
        title="Konfirmasi Hapus"
        confirmLabel="Hapus"
        isDeleting={isDeleting}
        onClose={closeDeleteSingle}
        onConfirm={confirmDeleteSingle}
      >
        Apakah Anda yakin ingin menghapus log aktivitas milik{" "}
        <strong className="font-semibold text-ink">{logToDelete?.name}</strong>?
      </ConfirmDeleteModal>

      <ConfirmDeleteModal
        isOpen={isBulkDeleteOpen}
        title="Konfirmasi Hapus Log"
        confirmLabel="Hapus Semua"
        isDeleting={isDeleting}
        onClose={closeBulkDelete}
        onConfirm={confirmDeleteBulk}
      >
        Apakah Anda yakin ingin menghapus{" "}
        <strong className="font-semibold text-ink">{selectedIds.length}</strong> log aktivitas
        yang dipilih?
      </ConfirmDeleteModal>

      <ToastContainer />
    </section>
  );
}
