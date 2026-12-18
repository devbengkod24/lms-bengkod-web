"use client";

import {
  RiAddLine,
  RiArrowLeftSLine,
  RiArrowRightSLine,
  RiSearchLine,
} from "@remixicon/react";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Modal from "@/features/shared/components/Modal";
import { ContentTabs } from "../../shared/ContentTabs";
import { useFaqList } from "../hooks/useFaqList";
import { FaqFormModal } from "./FaqFormModal";
import { FaqTable } from "./FaqTable";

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

export function FaqListView() {
  const {
    faqs,
    pagination,
    isLoading,
    error,
    status, changeStatus, searchTerm,
    currentPage,
    setCurrentPage,
    handleSearchChange,
    refetch,
    isFormOpen,
    isSubmitting,
    formValues,
    openAddModal,
    openEditModal,
    closeFormModal,
    handleSave,
    faqToDelete,
    isDeleting,
    openDeleteModal,
    closeDeleteModal,
    confirmDelete,
  } = useFaqList();

  const total = pagination?.total ?? faqs.length;
  const perPage = pagination?.per_page ?? 10;
  const offset = ((pagination?.current_page ?? 1) - 1) * perPage;
  const start = faqs.length ? offset + 1 : 0;
  const end = offset + faqs.length;

  return (
    <section className="min-w-0 text-ink">
      <ContentTabs active="pertanyaan" />

      <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="!text-2xl !font-bold !leading-8 text-ink">Pertanyaan (FAQ)</h1>
          <p className="mt-1 !text-sm leading-5 text-muted-foreground">
            Kelola daftar tanya jawab umum serta visibilitasnya pada halaman depan
          </p>
        </div>
        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex h-[38px] items-center gap-2 rounded-lg bg-navy800 px-4 text-[13px] font-semibold text-white transition-colors hover:bg-navy700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy700 focus-visible:ring-offset-2"
        >
          <RiAddLine size={16} aria-hidden /> Tambah FAQ
        </button>
      </header>

      <div className="overflow-hidden rounded-xl border border-line bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-5">
          <label className="relative w-full sm:w-[280px]">
            <RiSearchLine size={16} aria-hidden className="absolute left-3 top-2.5 text-muted-foreground" />
            <input
              type="text"
              value={searchTerm}
              onChange={handleSearchChange}
              aria-label="Cari pertanyaan"
              placeholder="Cari pertanyaan..."
              className="h-9 w-full rounded-lg border border-line bg-slate-50/70 pl-9 pr-3 text-sm text-ink outline-none placeholder:text-muted-foreground focus:border-navy700 focus:bg-white focus:ring-2 focus:ring-navy100"
            />
          </label>
          <select aria-label="Filter status FAQ" value={status}
            onChange={(event) => changeStatus(Number(event.target.value))}
            className="h-9 rounded-lg border border-lineStrong bg-white px-3 text-sm text-ink">
            <option value={0}>Semua status</option>
            <option value={1}>Tidak ditampilkan</option>
            <option value={2}>Ditampilkan di FAQ</option>
            <option value={3}>Ditampilkan di halaman utama</option>
          </select>
          <span aria-live="polite" className="text-[13px] font-medium text-muted-foreground">
            {total} pertanyaan
          </span>
        </div>

        <FaqTable
          faqs={faqs}
          isLoading={isLoading}
          error={error}
          offset={offset}
          onRetry={refetch}
          onEdit={openEditModal}
          onDelete={openDeleteModal}
        />

        {pagination && pagination.total_pages > 0 && (
          <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3 text-[13px] text-muted-foreground sm:px-5">
            <span>
              {faqs.length ? `Menampilkan ${start}–${end} dari ${total} pertanyaan` : "Menampilkan 0 pertanyaan"}
            </span>
            <nav aria-label="Halaman FAQ" className="flex flex-wrap items-center gap-1.5">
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

      <FaqFormModal
        isOpen={isFormOpen}
        isSubmitting={isSubmitting}
        initialValues={formValues}
        onClose={closeFormModal}
        onSave={handleSave}
      />

      <Modal isOpen={!!faqToDelete} onClose={closeDeleteModal} title="Konfirmasi Hapus">
        <p className="pt-4 text-sm text-text">
          Apakah Anda yakin ingin menghapus pertanyaan{" "}
          <strong className="font-semibold text-ink">{faqToDelete?.question}</strong>?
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
