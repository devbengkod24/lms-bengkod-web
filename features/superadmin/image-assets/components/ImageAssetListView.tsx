"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { RiAddLine, RiSearchLine } from "@remixicon/react";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useImageAssetList } from "../hooks/useImageAssetList";
import type { ImageFormatFilter } from "../types";
import { DeleteImageAssetModal, ImageAssetPagination } from "./ImageAssetListFooter";
import { ImageAssetTable } from "./ImageAssetTable";
import { ImagePreviewModal } from "./ImagePreviewModal";

const FORMAT_FILTERS: { key: ImageFormatFilter; label: string }[] = [
  { key: "all", label: "Semua" },
  { key: "png", label: "PNG" },
  { key: "jpg", label: "JPG" },
  { key: "svg", label: "SVG" },
  { key: "webp", label: "WEBP" },
];

export function ImageAssetListView() {
  const pathname = usePathname();
  const basePath = pathname.replace(/\/$/, "");

  const {
    images,
    pagination,
    isLoading,
    error,
    searchTerm,
    formatFilter,
    setFormatFilter,
    currentPage,
    setCurrentPage,
    handleSearchChange,
    refetch,
    previewItem,
    setPreviewItem,
    itemToDelete,
    isDeleting,
    openDeleteModal,
    closeDeleteModal,
    confirmDelete,
  } = useImageAssetList();

  const total = pagination?.total ?? images.length;
  const perPage = pagination?.per_page ?? 10;
  const offset = ((pagination?.current_page ?? 1) - 1) * perPage;
  const start = images.length ? offset + 1 : 0;
  const end = offset + images.length;

  return (
    <section className="min-w-0 text-ink">
      <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="!text-2xl !font-bold !leading-8 text-ink">Aset Gambar</h1>
          <p className="mt-1 !text-sm leading-5 text-muted-foreground">
            Kelola pustaka media gambar dan salin URL CDN untuk materi kursus
          </p>
        </div>
        <Link
          href={`${basePath}/tambah`}
          className="inline-flex h-[38px] items-center gap-2 rounded-lg bg-navy800 px-4 text-[13px] font-semibold text-white transition-colors hover:bg-navy700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy700 focus-visible:ring-offset-2"
        >
          <RiAddLine size={16} aria-hidden /> Upload Gambar
        </Link>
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
                aria-label="Cari judul atau nama file"
                placeholder="Cari judul atau nama file..."
                className="h-9 w-full rounded-lg border border-line bg-slate-50/70 pl-9 pr-3 text-sm text-ink outline-none placeholder:text-muted-foreground focus:border-navy700 focus:bg-white focus:ring-2 focus:ring-navy100"
              />
            </label>

            <span className="hidden h-5 w-px bg-line sm:inline-block" aria-hidden />

            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter format gambar">
              {FORMAT_FILTERS.map((f) => {
                const active = formatFilter === f.key;
                return (
                  <button
                    key={f.key}
                    type="button"
                    onClick={() => setFormatFilter(f.key)}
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
            {total} berkas
          </span>
        </div>

        <ImageAssetTable
          images={images}
          isLoading={isLoading}
          error={error}
          offset={offset}
          basePath={basePath}
          onRetry={refetch}
          onPreview={setPreviewItem}
          onDelete={openDeleteModal}
        />

        {pagination && (
          <ImageAssetPagination
            currentPage={currentPage}
            totalPages={pagination.total_pages}
            total={total}
            count={images.length}
            start={start}
            end={end}
            onPageChange={setCurrentPage}
          />
        )}
      </div>

      <ImagePreviewModal item={previewItem} onClose={() => setPreviewItem(null)} />

      <DeleteImageAssetModal
        item={itemToDelete}
        isDeleting={isDeleting}
        onClose={closeDeleteModal}
        onConfirm={confirmDelete}
      />

      <ToastContainer />
    </section>
  );
}
