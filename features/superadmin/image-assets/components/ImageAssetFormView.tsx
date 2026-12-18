"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { RiUpload2Line } from "@remixicon/react";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useImageAssetForm } from "../hooks/useImageAssetForm";

const field =
  "block h-[42px] w-full rounded-lg border border-lineStrong bg-white px-3.5 text-sm text-ink placeholder:text-muted-foreground focus:border-navy700 focus:outline-none focus:ring-2 focus:ring-navy100";

export function ImageAssetFormView() {
  const {
    isEditing,
    isLoading,
    isSubmitting,
    title,
    setTitle,
    description,
    setDescription,
    file,
    existingUrl,
    selectFile,
    handleSubmit,
    listUrl,
  } = useImageAssetForm();

  const [isDragging, setIsDragging] = useState(false);
  const [objectUrl, setObjectUrl] = useState("");

  useEffect(() => {
    if (!file) {
      setObjectUrl("");
      return;
    }
    const url = URL.createObjectURL(file);
    setObjectUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const previewUrl = objectUrl || existingUrl;

  return (
    <section className="min-w-0 text-ink">
      <header className="mb-5">
        <h1 className="!text-2xl !font-bold !leading-8 text-ink">
          {isEditing ? "Edit Gambar" : "Upload Gambar"}
        </h1>
        <p className="mt-1 !text-sm leading-5 text-muted-foreground">
          {isEditing
            ? "Perbarui judul, deskripsi, atau berkas gambar pada pustaka CDN"
            : "Unggah berkas gambar baru ke pustaka CDN untuk digunakan pada materi pembelajaran"}
        </p>
      </header>

      {isLoading ? (
        <div
          role="status"
          className="rounded-xl border border-line bg-white py-16 text-center text-sm text-muted-foreground"
        >
          Memuat data gambar...
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]"
        >
          {/* Kiri: Informasi gambar */}
          <div className="overflow-hidden rounded-xl border border-line bg-white">
            <div className="border-b border-line px-5 py-4 sm:px-6">
              <h2 className="!text-base !font-bold !leading-6 text-ink">Informasi gambar</h2>
            </div>

            <div className="space-y-4 p-5 sm:p-6">
              <div>
                <label htmlFor="asset-title" className="mb-1.5 block text-xs font-semibold text-ink">
                  Judul gambar <span className="text-danger">*</span>
                </label>
                <input
                  id="asset-title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Contoh: banner-bootcamp-2026"
                  className={field}
                />
              </div>

              <div>
                <label htmlFor="asset-desc" className="mb-1.5 block text-xs font-semibold text-ink">
                  Deskripsi
                </label>
                <textarea
                  id="asset-desc"
                  rows={5}
                  maxLength={300}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Tambahkan keterangan singkat atau catatan pemakaian gambar..."
                  className="block min-h-[140px] w-full rounded-lg border border-lineStrong bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-muted-foreground focus:border-navy700 focus:outline-none focus:ring-2 focus:ring-navy100"
                />
                <div className="mt-1.5 text-right text-xs text-muted-foreground">
                  {description.length} / 300 karakter
                </div>
              </div>
            </div>

            <footer className="flex flex-wrap justify-end gap-2.5 border-t border-line bg-slate-50/70 px-5 py-3.5 text-[13px] sm:px-6">
              <Link
                href={listUrl}
                className="inline-flex h-[38px] items-center rounded-lg border border-lineStrong bg-white px-4 font-medium text-ink hover:bg-navy50"
              >
                Batal
              </Link>
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex h-[38px] items-center gap-1.5 rounded-lg bg-navy800 px-4 font-semibold text-white hover:bg-navy700 disabled:opacity-60"
              >
                <RiUpload2Line size={16} aria-hidden />
                {isSubmitting ? "Mengunggah..." : isEditing ? "Simpan Perubahan" : "Upload Gambar"}
              </button>
            </footer>
          </div>

          {/* Kanan: Berkas gambar */}
          <div className="overflow-hidden rounded-xl border border-line bg-white">
            <div className="border-b border-line px-5 py-4 sm:px-6">
              <h2 className="!text-base !font-bold !leading-6 text-ink">Berkas gambar</h2>
            </div>

            <div className="space-y-3 p-5 sm:p-6">
              <div>
                <p className="!text-xs font-semibold text-ink">
                  Gambar {!isEditing && <span className="text-danger">*</span>}
                </p>
                <p className="mt-0.5 !text-xs text-muted-foreground">
                  Tersimpan otomatis pada CDN Bengkel Koding
                </p>
              </div>

              <label
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  selectFile(e.dataTransfer.files?.[0] ?? null);
                }}
                className={`flex min-h-[210px] cursor-pointer flex-col items-center justify-center gap-2.5 overflow-hidden rounded-xl border border-dashed p-4 text-center transition-colors ${
                  isDragging
                    ? "border-navy800 bg-navy50"
                    : "border-lineStrong bg-slate-50/70 hover:border-navy700 hover:bg-navy50/40"
                }`}
              >
                {previewUrl ? (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={previewUrl}
                      alt="Preview gambar"
                      className="max-h-[170px] w-full rounded-lg object-contain"
                    />
                    <span className="text-xs font-medium text-navy800">
                      {file ? file.name : "Klik atau seret gambar baru untuk mengganti"}
                    </span>
                  </>
                ) : (
                  <>
                    <span className="inline-grid size-10 place-items-center rounded-lg border border-line bg-white text-navy800">
                      <RiUpload2Line size={18} aria-hidden />
                    </span>
                    <div>
                      <p className="!text-[13px] font-semibold text-ink">
                        Klik atau seret gambar ke sini
                      </p>
                      <p className="mt-0.5 !text-xs text-muted-foreground">
                        PNG, JPG, SVG, atau WEBP, maks. 10 MB
                      </p>
                    </div>
                  </>
                )}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => selectFile(e.target.files?.[0] ?? null)}
                />
              </label>
            </div>
          </div>
        </form>
      )}

      <ToastContainer />
    </section>
  );
}
