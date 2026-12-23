"use client";

import { Suspense } from "react";
import Link from "next/link";
import { RiCheckLine } from "@remixicon/react";
import { ToastContainer } from "@/features/shared/toast";
import { usePathCategoryForm } from "../../hooks/usePathCategoryForm";
import type { LoadErrorKind } from "../../types";
import { LoadErrorNotice } from "../LoadErrorNotice";
import { PathCategoryImageField } from "./PathCategoryImageField";

const LOAD_ERROR_COPY: Record<LoadErrorKind, { title: string; description: string }> = {
  connection: {
    title: "Koneksi terputus",
    description:
      "Server tidak bisa dihubungi, jadi data kategori belum termuat. Formulir disembunyikan supaya data yang tersimpan tidak tertimpa. Periksa koneksi internet, lalu coba lagi.",
  },
  other: {
    title: "Data kategori tidak berhasil dimuat",
    description:
      "Kategori ini mungkin sudah dihapus, atau server sedang bermasalah. Formulir disembunyikan supaya data yang tersimpan tidak tertimpa. Coba lagi, atau kembali ke daftar.",
  },
};

const field =
  "block w-full rounded-lg border border-lineStrong bg-white px-3.5 text-sm text-ink placeholder:text-slate-400 focus:border-navy700 focus:outline-none focus:ring-2 focus:ring-navy100";

export function PathCategoryForm({ editing = false }: { editing?: boolean }) {
  return <Suspense fallback={null}><PathCategoryFormContent editing={editing} /></Suspense>;
}

function PathCategoryFormContent({ editing }: { editing: boolean }) {
  const {
    form, image, isLoading, isSubmitting, loadError, retryLoad, retried,
    handleNameChange, handleDescriptionChange, handleSubmit, listUrl,
  } = usePathCategoryForm(editing);

  return (
    <section className="min-w-0 text-ink">
      <header className="mb-6">
        <h1 className="!text-2xl font-bold leading-8">{editing ? "Edit" : "Tambah"} Kategori Learning Path</h1>
        <p className="mt-1 !text-sm leading-5 text-slate-500">
          {editing
            ? "Perbarui nama, deskripsi, dan gambar kategori learning path"
            : "Tambahkan kategori baru untuk mengelompokkan learning path di Bengkel Koding"}
        </p>
      </header>

      <form onSubmit={handleSubmit} className="overflow-hidden rounded-xl border border-line bg-white">
        <h2 className="border-b border-line px-6 py-4 !text-base font-semibold leading-6 text-ink">Informasi kategori</h2>
        {loadError ? (
          <div className="p-6">
            <LoadErrorNotice kind={loadError} {...LOAD_ERROR_COPY[loadError]} busy={isLoading}
              onRetry={retryLoad} backHref={listUrl} />
          </div>
        ) : isLoading ? (
          <p role="status" className="px-6 py-10 text-center text-sm text-slate-500">Memuat data kategori...</p>
        ) : (
          <>
            <div className="flex flex-col gap-5 p-6">
              <div>
                <label htmlFor="name" className="mb-2 block !text-sm text-text">
                  Nama kategori learning path <span aria-hidden="true">*</span>
                </label>
                <input id="name" name="name" type="text" value={form.name} onChange={handleNameChange}
                  required maxLength={255} autoFocus={retried}
                  placeholder="Contoh: Web Development, Mobile Development, Data Science"
                  className={`${field} h-11`} />
              </div>
              <div>
                <label htmlFor="description" className="mb-2 block !text-sm text-text">Deskripsi</label>
                <textarea id="description" name="description" value={form.description || ""}
                  onChange={handleDescriptionChange} rows={6}
                  placeholder="Tuliskan deskripsi singkat mengenai ruang lingkup atau tujuan kategori learning path ini..."
                  className={`${field} min-h-[152px] py-3`} />
              </div>
              <PathCategoryImageField image={image} disabled={isSubmitting} />
            </div>
            <footer className="flex flex-wrap justify-end gap-2.5 border-t border-line px-6 py-4 text-[13px]">
              <Link href={listUrl}
                className="inline-flex h-10 items-center rounded-lg border border-lineStrong bg-white px-5 text-text hover:bg-navy50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy700">
                Batal
              </Link>
              <button type="submit" disabled={isSubmitting}
                className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg bg-navy800 px-4 font-semibold text-white hover:bg-navy900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy700 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60">
                <RiCheckLine size={16} aria-hidden />
                {isSubmitting ? "Menyimpan..." : editing ? "Simpan Perubahan" : "Simpan Kategori"}
              </button>
            </footer>
          </>
        )}
      </form>
      <ToastContainer />
    </section>
  );
}
