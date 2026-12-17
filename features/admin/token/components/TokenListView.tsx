"use client";

import {
  RiAddLine,
  RiArrowLeftSLine,
  RiArrowRightSLine,
  RiDownload2Line,
  RiSearchLine,
  RiSendPlaneLine,
} from "@remixicon/react";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useTokenList } from "../hooks/useTokenList";
import { GenerateTokenModal } from "./GenerateTokenModal";
import { SendTokenModal } from "./SendTokenModal";
import { TokenTable } from "./TokenTable";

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

export function TokenListView() {
  const {
    tokens,
    pagination,
    isLoading,
    error,
    searchTerm,
    setSearchTerm,
    usedFilter,
    setUsedFilter,
    expiredFilter,
    setExpiredFilter,
    currentPage,
    setCurrentPage,
    selectedIds,
    toggleSelect,
    toggleSelectAll,
    refetch,
    isExporting,
    handleExport,
    isGenerateOpen,
    setIsGenerateOpen,
    isGenerating,
    handleGenerate,
    isSendOpen,
    setIsSendOpen,
    isSending,
    categories,
    handleSendForm,
    handleSendExcel,
  } = useTokenList();

  const total = pagination?.total ?? tokens.length;
  const perPage = pagination?.per_page ?? 10;
  const offset = ((pagination?.current_page ?? 1) - 1) * perPage;
  const start = tokens.length ? offset + 1 : 0;
  const end = offset + tokens.length;

  return (
    <section className="min-w-0 text-ink">
      <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="!text-2xl !font-bold !leading-8 text-ink">Token</h1>
          <p className="mt-1 !text-sm leading-5 text-muted-foreground">
            Kelola kode aktivasi kelas premium, masa berlaku, dan pengiriman token
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExport}
            disabled={isExporting}
            className="inline-flex h-[38px] items-center gap-2 rounded-lg border border-lineStrong bg-white px-3.5 text-[13px] font-medium text-ink hover:bg-navy50 disabled:opacity-50"
          >
            <RiDownload2Line size={16} aria-hidden />
            {isExporting ? "Mengunduh..." : "Export Token"}
          </button>
          <button
            type="button"
            onClick={() => setIsSendOpen(true)}
            className="inline-flex h-[38px] items-center gap-2 rounded-lg border border-lineStrong bg-white px-3.5 text-[13px] font-medium text-ink hover:bg-navy50"
          >
            <RiSendPlaneLine size={16} aria-hidden /> Send Token
          </button>
          <button
            type="button"
            onClick={() => setIsGenerateOpen(true)}
            className="inline-flex h-[38px] items-center gap-2 rounded-lg bg-navy800 px-4 text-[13px] font-semibold text-white transition-colors hover:bg-navy700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy700 focus-visible:ring-offset-2"
          >
            <RiAddLine size={16} aria-hidden /> Generate Token
          </button>
        </div>
      </header>

      <div className="overflow-hidden rounded-xl border border-line bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-5">
          <div className="flex flex-wrap items-center gap-2.5">
            <label className="relative w-full sm:w-[240px]">
              <RiSearchLine
                size={16}
                aria-hidden
                className="absolute left-3 top-2.5 text-muted-foreground"
              />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                aria-label="Cari kode token"
                placeholder="Cari kode token..."
                className="h-9 w-full rounded-lg border border-line bg-slate-50/70 pl-9 pr-3 text-sm text-ink outline-none placeholder:text-muted-foreground focus:border-navy700 focus:bg-white focus:ring-2 focus:ring-navy100"
              />
            </label>

            <select
              aria-label="Filter penggunaan token"
              value={usedFilter}
              onChange={(e) => setUsedFilter(e.target.value)}
              className="h-9 rounded-lg border border-lineStrong bg-white px-3 text-[13px] text-ink outline-none focus:border-navy700 focus:ring-2 focus:ring-navy100"
            >
              <option value="">Penggunaan: Semua</option>
              <option value="0">Belum digunakan</option>
              <option value="1">Digunakan</option>
            </select>

            <select
              aria-label="Filter kedaluwarsa token"
              value={expiredFilter}
              onChange={(e) => setExpiredFilter(e.target.value)}
              className="h-9 rounded-lg border border-lineStrong bg-white px-3 text-[13px] text-ink outline-none focus:border-navy700 focus:ring-2 focus:ring-navy100"
            >
              <option value="">Kedaluwarsa: Semua</option>
              <option value="0">Aktif</option>
              <option value="1">Kedaluwarsa</option>
            </select>
          </div>

          <span aria-live="polite" className="text-[13px] font-medium text-muted-foreground">
            {total} token
          </span>
        </div>

        <TokenTable
          tokens={tokens}
          isLoading={isLoading}
          error={error}
          selectedIds={selectedIds}
          onToggleSelect={toggleSelect}
          onToggleSelectAll={toggleSelectAll}
          onRetry={refetch}
          onSend={() => setIsSendOpen(true)}
        />

        {pagination && pagination.total_pages > 0 && (
          <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3 text-[13px] text-muted-foreground sm:px-5">
            <span>
              {tokens.length ? `Menampilkan ${start}–${end} dari ${total} token` : "Menampilkan 0 token"}
            </span>
            <nav aria-label="Halaman Token" className="flex flex-wrap items-center gap-1.5">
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

      <GenerateTokenModal
        isOpen={isGenerateOpen}
        isGenerating={isGenerating}
        onClose={() => setIsGenerateOpen(false)}
        onSubmit={handleGenerate}
      />

      <SendTokenModal
        isOpen={isSendOpen}
        isSending={isSending}
        categories={categories}
        onClose={() => setIsSendOpen(false)}
        onSubmitForm={handleSendForm}
        onSubmitExcel={handleSendExcel}
      />

      <ToastContainer />
    </section>
  );
}
