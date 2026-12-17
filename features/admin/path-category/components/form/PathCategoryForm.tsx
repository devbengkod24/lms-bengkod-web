"use client";

import Link from "next/link";
import "react-toastify/dist/ReactToastify.css";
import { ToastContainer } from "react-toastify";
import Button from "@/features/shared/components/Button";
import Input from "@/features/shared/components/Input";
import TextArea from "@/features/shared/components/TextArea";
import { usePathCategoryForm } from "../../hooks/usePathCategoryForm";
import type { LoadErrorKind } from "../../types";
import { LoadErrorNotice } from "../LoadErrorNotice";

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

export function PathCategoryForm({ editing = false }: { editing?: boolean }) {
  const {
    form, isLoading, isSubmitting, loadError, retryLoad, retried,
    handleNameChange, handleDescriptionChange, handleSubmit, listUrl,
  } = usePathCategoryForm(editing);

  return (
    <>
      <div className="mb-4">
        <p className="font-semibold text-neutral2 text-base">{editing ? "Edit Data" : "Tambah Data"}</p>
        <p className="text-neutral3 text-sm">Kategori Learning Path</p>
      </div>

      <form onSubmit={handleSubmit} className="w-full bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
        {loadError ? (
          <LoadErrorNotice
            kind={loadError}
            {...LOAD_ERROR_COPY[loadError]}
            busy={isLoading}
            onRetry={retryLoad}
            backHref={listUrl}
          />
        ) : isLoading ? (
          <div className="py-8 text-center text-gray-500">Memuat data kategori...</div>
        ) : (
          <>
            <div className="mb-4">
              <Input
                name="name"
                label="Nama Kategori Learning Path"
                type="text"
                value={form.name}
                onChange={handleNameChange}
                placeholder={editing ? undefined : "Contoh: Web Developer, Data Science, Mobile Development"}
                required
                autoFocus={retried}
              />
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-1">Deskripsi (Opsional)</label>
              <TextArea
                name="description"
                value={form.description || ""}
                onChange={handleDescriptionChange}
                placeholder={editing ? undefined : "Deskripsi singkat seputar kategori learning path ini..."}
                className="block w-full px-3 py-2 border rounded-md text-neutral1 focus:outline-none focus:ring-4 focus:ring-primary5 focus:border-primary1 sm:text-sm"
              />
            </div>

            <div className="flex items-center justify-end gap-3">
              <Link
                href={listUrl}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
              >
                Batal
              </Link>
              <Button
                text={isSubmitting ? "Menyimpan..." : editing ? "Simpan Perubahan" : "Tambah Kategori"}
                type="submit"
                disabled={isSubmitting}
              />
            </div>
          </>
        )}
      </form>
      <ToastContainer />
    </>
  );
}
