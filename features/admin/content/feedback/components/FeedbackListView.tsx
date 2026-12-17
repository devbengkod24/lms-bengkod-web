"use client";

import {
  RiArrowLeftSLine,
  RiArrowRightSLine,
  RiSearchLine,
  RiStarFill,
} from "@remixicon/react";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Modal from "@/features/shared/components/Modal";
import { ContentTabs } from "../../shared/ContentTabs";
import { useFeedbackList } from "../hooks/useFeedbackList";
import type { RatingFilter } from "../types";
import { FeedbackDetailModal } from "./FeedbackDetailModal";
import { FeedbackTable } from "./FeedbackTable";

const RATING_FILTERS: { key: RatingFilter; label: string }[] = [
  { key: "all", label: "Semua rating" },
  { key: "5", label: "5 Bintang" },
  { key: "4", label: "4 Bintang" },
  { key: "lte3", label: "≤ 3 Bintang" },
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

export function FeedbackListView() {
  const {
    feedbacks,
    averageRating,
    pagination,
    isLoading,
    error,
    searchTerm,
    ratingFilter,
    setRatingFilter,
    currentPage,
    setCurrentPage,
    handleSearchChange,
    refetch,
    selectedFeedback,
    setSelectedFeedback,
    feedbackToDelete,
    isDeleting,
    openDeleteModal,
    closeDeleteModal,
    confirmDelete,
  } = useFeedbackList();

  const total = pagination?.total ?? feedbacks.length;
  const perPage = pagination?.per_page ?? 10;
  const offset = ((pagination?.current_page ?? 1) - 1) * perPage;
  const start = feedbacks.length ? offset + 1 : 0;
  const end = offset + feedbacks.length;

  return (
    <section className="min-w-0 text-ink">
      <ContentTabs active="feedback" />

      <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="!text-2xl !font-bold !leading-8 text-ink">Feedback Mahasiswa</h1>
          <p className="mt-1 !text-sm leading-5 text-muted-foreground">
            Tinjau ulasan dan penilaian mahasiswa terhadap materi kursus di Bengkel Koding
          </p>
        </div>
        <div className="inline-flex items-center gap-2.5 rounded-lg border border-line bg-white px-3.5 py-1.5">
          <span className="inline-flex items-center gap-1.5 text-sm !font-bold text-amber-600 tabular-nums">
            <RiStarFill size={15} className="text-amber-500" aria-hidden />
            {averageRating}
          </span>
          <span className="h-4 w-px bg-line" aria-hidden />
          <span className="text-xs font-medium text-muted-foreground">dari {total} ulasan</span>
        </div>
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
                aria-label="Cari mahasiswa atau kursus"
                placeholder="Cari mahasiswa atau kursus..."
                className="h-9 w-full rounded-lg border border-line bg-slate-50/70 pl-9 pr-3 text-sm text-ink outline-none placeholder:text-muted-foreground focus:border-navy700 focus:bg-white focus:ring-2 focus:ring-navy100"
              />
            </label>

            <span className="hidden h-5 w-px bg-line sm:inline-block" aria-hidden />

            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter rating">
              {RATING_FILTERS.map((f) => {
                const active = ratingFilter === f.key;
                return (
                  <button
                    key={f.key}
                    type="button"
                    onClick={() => setRatingFilter(f.key)}
                    className={`h-8 rounded-full border px-3.5 text-xs transition-colors ${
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
            {total} ulasan
          </span>
        </div>

        <FeedbackTable
          feedbacks={feedbacks}
          isLoading={isLoading}
          error={error}
          offset={offset}
          onRetry={refetch}
          onView={setSelectedFeedback}
          onDelete={openDeleteModal}
        />

        {pagination && pagination.total_pages > 0 && (
          <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3 text-[13px] text-muted-foreground sm:px-5">
            <span>
              {feedbacks.length
                ? `Menampilkan ${start}–${end} dari ${total} ulasan`
                : "Menampilkan 0 ulasan"}
            </span>
            <nav aria-label="Halaman Feedback" className="flex flex-wrap items-center gap-1.5">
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

      <FeedbackDetailModal item={selectedFeedback} onClose={() => setSelectedFeedback(null)} />

      <Modal isOpen={!!feedbackToDelete} onClose={closeDeleteModal} title="Konfirmasi Hapus">
        <p className="pt-4 text-sm text-text">
          Apakah Anda yakin ingin menghapus feedback dari{" "}
          <strong className="font-semibold text-ink">{feedbackToDelete?.studentName}</strong>?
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
