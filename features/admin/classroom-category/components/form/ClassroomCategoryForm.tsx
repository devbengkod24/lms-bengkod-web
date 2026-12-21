"use client";

import { Suspense } from "react";
import Link from "next/link";
import { RiCheckLine } from "@remixicon/react";
import TextArea from "@/features/shared/components/TextArea";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useCategoryForm } from "../../hooks/useCategoryForm";

const field = "block w-full rounded-lg border border-lineStrong bg-white px-3.5 text-sm leading-5 text-ink placeholder:text-slate-400 focus:border-navy700 focus:outline-none focus:ring-2 focus:ring-navy100";

export function ClassroomCategoryForm({ editing = false }: { editing?: boolean }) {
  return <Suspense fallback={null}><CategoryFormContent editing={editing} /></Suspense>;
}

function CategoryFormContent({ editing }: { editing: boolean }) {
  const {
    form, isLoading, isSubmitting, handleNameChange, handleDescriptionChange, handleSubmit, listUrl,
  } = useCategoryForm(editing);

  return (
    <section className="min-w-0 text-ink">
      <header className="mb-5">
        <h1 className="!text-2xl font-bold leading-8">{editing ? "Edit" : "Tambah"} Kategori Kelas</h1>
        <p className="mt-1 !text-sm leading-5 text-slate-500">
          {editing ? "Perbarui informasi kategori kelas di Bengkel Koding"
            : "Tambahkan kategori baru untuk mengelompokkan kelas di Bengkel Koding"}
        </p>
      </header>
      <form onSubmit={handleSubmit} className="overflow-hidden rounded-xl border border-line bg-white">
        {isLoading ? (
          <div role="status" className="py-8 text-center text-sm text-slate-500">Memuat data kategori kelas...</div>
        ) : (
          <>
            <div className="p-4 sm:p-6">
              <h2 className="mb-5 border-b border-slate-100 pb-3 !text-base font-bold leading-6 text-navy800">
                Informasi Kategori
              </h2>
              <label htmlFor="name" className="mb-2 block !text-sm text-text">
                Nama Kategori Kelas <span aria-hidden="true">*</span>
              </label>
              <input id="name" name="name" type="text" value={form.name} onChange={handleNameChange}
                aria-required="true" placeholder="Contoh: Reguler, Bootcamp, Workshop"
                className={`${field} h-[42px]`} />
              <label htmlFor="description" className="mb-2 mt-5 block !text-sm text-text">Deskripsi</label>
              <TextArea id="description" name="description" value={form.description || ""}
                onChange={handleDescriptionChange} aria-describedby="description-count"
                placeholder="Tuliskan deskripsi singkat mengenai ruang lingkup atau tujuan kategori kelas ini..."
                className={`${field} min-h-[132px] py-3`} />
              <p id="description-count" className="mt-2 text-right !text-xs text-slate-500">
                {form.description?.length ?? 0} / 300 karakter
              </p>
            </div>
            <footer className="flex flex-wrap justify-end gap-2.5 border-t border-line bg-slate-50 px-4 py-3.5 text-[13px] sm:px-6">
              <Link href={listUrl} className="inline-flex h-[38px] items-center rounded-lg border border-lineStrong bg-white px-5 text-text hover:bg-navy50">
                Batal
              </Link>
              <button type="submit" disabled={isSubmitting}
                className="inline-flex h-[38px] items-center gap-2 rounded-lg bg-navy800 px-4 font-semibold text-white hover:bg-navy900 disabled:opacity-60">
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
