"use client";

import Link from "next/link";
import type { ChangeEvent } from "react";
import "react-toastify/dist/ReactToastify.css";
import { ToastContainer } from "react-toastify";
import { useRegisterBreadcrumbLabel } from "@/features/admin/context/BreadcrumbLabelContext";
import Button from "@/features/shared/components/Button";
import ImageSelector from "@/features/shared/components/ImageSelector";
import Input from "@/features/shared/components/Input";
import { useLearningPathForm } from "../../hooks/useLearningPathForm";
import type { LoadErrorKind } from "../../types";
import { LoadErrorNotice } from "../LoadErrorNotice";
import { ImageUrlField } from "./ImageUrlField";

type TextKey = "name" | "short_description" | "category" | "url_trailer" | "author";

const LOAD_ERROR_COPY: Record<LoadErrorKind, { title: string; description: string }> = {
  connection: {
    title: "Koneksi terputus",
    description:
      "Server tidak bisa dihubungi, jadi data learning path belum termuat. Formulir disembunyikan supaya data yang tersimpan tidak tertimpa. Periksa koneksi internet, lalu coba lagi.",
  },
  other: {
    title: "Data learning path tidak berhasil dimuat",
    description:
      "Learning path ini mungkin sudah dihapus, atau server sedang bermasalah. Formulir disembunyikan supaya data yang tersimpan tidak tertimpa. Coba lagi, atau kembali ke daftar.",
  },
};

function EditBreadcrumbLabel({ id, label }: { id: number; label: string }) {
  useRegisterBreadcrumbLabel("learningPath", id, label || undefined);
  return null;
}

export function LearningPathForm({ editing = false }: { editing?: boolean }) {
  const {
    id, form, setField, categoryOptions, picker, setPicker, selectImage, isLoading, isSubmitting, savedName,
    loadError, retryLoad, retried, handleSubmit, listUrl,
  } = useLearningPathForm(editing);

  // Form tambah memakai input tak-terkontrol (perilaku lama), form edit terkontrol.
  const bind = (key: TextKey) => ({
    value: editing ? form[key] : undefined,
    onChange: (event: ChangeEvent<HTMLInputElement>) => setField(key, event.target.value),
  });

  return (
    <>
      {id !== undefined && <EditBreadcrumbLabel id={id} label={savedName} />}
      {/* title */}
      <div className="mb-4">
        <p className="font-semibold text-neutral2 text-base">{editing ? "Edit Data" : "Tambah Data"}</p>
        <p className="text-neutral3 text-sm">Learning Path</p>
      </div>
      {/* form card */}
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
          <div className="py-8 text-center text-gray-500">
            Memuat data learning path...
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2">
              {/* Kolom Kiri */}
              <div className="flex flex-col">
                <Input label="Name" type="text" name="name" required autoFocus={retried} {...bind("name")} />
                <ImageUrlField
                  label="Image URL"
                  name="image"
                  value={form.image}
                  required
                  onChange={(value) => setField("image", value)}
                  onChoose={() => setPicker("image")}
                />
                <div className="mb-4">
                  <label className={`block ${editing ? "text-sm" : "text-md"} font-medium text-neutral2 mb-1`}>
                    Kategori Learning Path
                  </label>
                  <select
                    value={form.path_category_id || ""}
                    onChange={(event) => setField("path_category_id", event.target.value ? Number(event.target.value) : null)}
                    className="w-full p-2 border border-neutral4 rounded-md text-neutral1 focus:outline-none focus:ring-4 focus:ring-primary5 focus:border-primary1 text-sm bg-white"
                  >
                    <option value="">Pilih Kategori</option>
                    {categoryOptions.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>
                <Input label="Short Description" type="text" name="short_description" {...bind("short_description")} />
                <Input label="Category" type="text" name="category" {...bind("category")} />
                <Input label="URL Trailer" type="text" name="url_trailer" {...bind("url_trailer")} />
              </div>

              {/* Kolom Kanan */}
              <div className="flex flex-col">
                <Input label="Author" type="text" name="author" {...bind("author")} />
                <ImageUrlField
                  label="Background Image URL"
                  name="background_image"
                  value={form.background_image}
                  onChange={(value) => setField("background_image", value)}
                  onChoose={() => setPicker("background_image")}
                />
                <div className="mb-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <textarea
                    name="description"
                    value={editing ? form.description : undefined}
                    onChange={(event) => setField("description", event.target.value)}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
                    style={{ minHeight: "180px" }}
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 mt-6 pt-4 border-t border-gray-100">
              <Link
                href={listUrl}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
              >
                Batal
              </Link>
              <Button
                text={isSubmitting ? "Menyimpan..." : editing ? "Simpan Perubahan" : "Tambah Learning Path"}
                type="submit"
                disabled={isSubmitting}
              />
            </div>
          </>
        )}
      </form>

      {picker && <ImageSelector onClose={() => setPicker(null)} onSelect={(image) => selectImage(image.full_url)} />}
      <ToastContainer />
    </>
  );
}
