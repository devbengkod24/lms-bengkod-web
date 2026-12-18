"use client";

import { usePathname } from "next/navigation";
import {
  RiAddLine,
  RiArrowLeftSLine,
  RiArrowRightSLine,
  RiSearchLine,
} from "@remixicon/react";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Modal from "@/features/shared/components/Modal";
import { useTemplateList } from "../hooks/useTemplateList";
import type { TemplateFilter } from "../types";
import { CreateTemplateModal } from "./CreateTemplateModal";
import { TemplateTable } from "./TemplateTable";

const FILTERS: { key: TemplateFilter; label: string }[] = [
  { key: "all", label: "Semua" },
  { key: "quiz", label: "Quiz" },
  { key: "tugas", label: "Tugas" },
  { key: "artikel", label: "Artikel" },
];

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

export function TemplateListView() {
  const pathname = usePathname();
  const basePath = pathname.replace(/\/$/, "");

  const {
    templates,
    pagination,
    isLoading,
    error,
    searchTerm,
    categoryFilter,
    currentPage,
    setCurrentPage,
    handleSearchChange,
    handleFilterChange,
    refetch,
    isCreateOpen,
    setIsCreateOpen,
    itemToDelete,
    isDeleting,
    openDeleteModal,
    closeDeleteModal,
    confirmDelete,
  } = useTemplateList();

  const total = pagination?.total ?? templates.length;
  const perPage = pagination?.per_page ?? 10;
  const offset = ((pagination?.current_page ?? 1) - 1) * perPage;
  const start = templates.length ? offset + 1 : 0;
  const end = offset + templates.length;

  return (
    <section className="min-w-0 text-ink">
      <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="!text-2xl !font-bold !leading-8 text-ink">Template</h1>
          <p className="mt-1 !text-sm leading-5 text-muted-foreground">
            Kelola template kuis, tugas, dan artikel siap pakai untuk mempercepat penyusunan kursus
          </p>
        </div>
        <button
          type="button"
          onClick={() => setIsCreateOpen(true)}
          className="inline-flex h-[38px] items-center gap-2 rounded-lg bg-navy800 px-4 text-[13px] font-semibold text-white transition-colors hover:bg-navy700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy700 focus-visible:ring-offset-2"
        >
          <RiAddLine size={16} aria-hidden /> Buat Template
        </button>
      </header>

      <div className="overflow-hidden rounded-xl border border-line bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-5">
          <div className="flex flex-wrap items-center gap-2.5">
            <label className="relative w-full sm:w-[250px]">
              <RiSearchLine
                size={16}
                aria-hidden
                className="absolute left-3 top-2.5 text-muted-foreground"
              />
              <input
                type="text"
                value={searchTerm}
                onChange={handleSearchChange}
                aria-label="Cari template"
                placeholder="Cari template..."
                className="h-9 w-full rounded-lg border border-line bg-slate-50/70 pl-9 pr-3 text-sm text-ink outline-none placeholder:text-muted-foreground focus:border-navy700 focus:bg-white focus:ring-2 focus:ring-navy100"
              />
            </label>

            <span className="hidden h-5 w-px bg-line sm:inline-block" aria-hidden />

            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter kategori template">
              {FILTERS.map((f) => {
                const active = categoryFilter === f.key;
                return (
                  <button
                    key={f.key}
                    type="button"
                    onClick={() => handleFilterChange(f.key)}
                    className={`h-8 rounded-lg border px-3 text-xs transition-colors ${
                      active
                        ? "border-navy100 bg-navy50 font-semibold text-navy800"
                        : "border-line bg-white font-medium text-muted-foreground hover:bg-slate-50 hover:text-ink"
                    }`}
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>
          </div>

          <span aria-live="polite" className="text-[13px] font-medium text-muted-foreground">
            {total} template
          </span>
        </div>

        <TemplateTable
          templates={templates}
          isLoading={isLoading}
          error={error}
          offset={offset}
          basePath={basePath}
          onRetry={refetch}
          onDelete={openDeleteModal}
        />

        {pagination && pagination.last_page > 0 && (
          <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3 text-[13px] text-muted-foreground sm:px-5">
            <span>
              {templates.length ? `Menampilkan ${start}–${end} dari ${total} template` : "Menampilkan 0 template"}
            </span>
            <nav aria-label="Halaman Template" className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                className={pageBtn}
                aria-label="Halaman sebelumnya"
                disabled={currentPage <= 1}
                onClick={() => setCurrentPage(currentPage - 1)}
              >
                <RiArrowLeftSLine size={16} aria-hidden />
              </button>
              {getPages(currentPage, pagination.last_page).map((page, idx) =>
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
                disabled={currentPage >= pagination.last_page}
                onClick={() => setCurrentPage(currentPage + 1)}
              >
                <RiArrowRightSLine size={16} aria-hidden />
              </button>
            </nav>
          </footer>
        )}
      </div>

      <CreateTemplateModal
        isOpen={isCreateOpen}
        basePath={basePath}
        onClose={() => setIsCreateOpen(false)}
      />

      <Modal isOpen={!!itemToDelete} onClose={closeDeleteModal} title="Konfirmasi Hapus">
        <p className="pt-4 !text-sm text-text">
          Apakah Anda yakin ingin menghapus template{" "}
          <strong className="font-semibold text-ink">{itemToDelete?.name}</strong>?
        </p>
        <div className="mt-5 flex justify-end gap-2 text-[13px]">
          <button
            type="button"
            onClick={closeDeleteModal}
            disabled={isDeleting}
            className="h-[38px] rounded-lg border border-lineStrong bg-white px-4 text-text hover:bg-navy50 disabled:opacity-50"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={confirmDelete}
            disabled={isDeleting}
            className="h-[38px] rounded-lg bg-danger px-4 font-semibold text-white hover:opacity-90 disabled:opacity-50"
          >
            {isDeleting ? "Menghapus..." : "Hapus"}
          </button>
        </div>
      </Modal>

      <ToastContainer />
    </section>
  );
}
