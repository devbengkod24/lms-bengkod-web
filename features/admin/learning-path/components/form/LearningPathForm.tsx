"use client";

import Link from "next/link";
import { useEffect, type ChangeEvent } from "react";
import "react-toastify/dist/ReactToastify.css";
import { ToastContainer } from "react-toastify";
import { useRegisterBreadcrumbLabel } from "@/features/admin/context/BreadcrumbLabelContext";
import ImageSelector from "@/features/shared/components/ImageSelector";
import { useLearningPathForm } from "../../hooks/useLearningPathForm";
import type { LoadErrorKind } from "../../types";
import { LoadErrorNotice } from "../LoadErrorNotice";
import { RiCheckLine } from "@remixicon/react";
import { primary, outline, StatePanel } from "../StatePanel";
import { ImageUrlField, field, heading, labelStyle } from "./ImageUrlField";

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

  useEffect(() => {
    if (!picker) return;
    const close = (event: KeyboardEvent) => { if (event.key === "Escape") setPicker(null); };
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, [picker, setPicker]);

  const bind = (key: TextKey) => ({
    id: key, name: key, className: field, value: form[key],
    onChange: (event: ChangeEvent<HTMLInputElement>) => setField(key, event.target.value),
  });

  return (
    <section className="min-w-0 text-ink">
      {id !== undefined && <EditBreadcrumbLabel id={id} label={savedName} />}
      <header className="mb-6">
        <h1 className="!text-2xl font-bold leading-8">{editing ? "Edit" : "Tambah"} Learning Path</h1>
        <p className="mt-1 !text-sm leading-5 text-slate-500">
          {editing ? "Perbarui informasi dan media jalur belajar." : "Buat jalur belajar baru. Atur urutan kursus di silabus setelah menyimpan."}
        </p>
      </header>
      {loadError ? (
        <StatePanel>
          <LoadErrorNotice kind={loadError} {...LOAD_ERROR_COPY[loadError]} busy={isLoading} onRetry={retryLoad} backHref={listUrl} />
        </StatePanel>
      ) : isLoading ? (
        <StatePanel><p role="status">Memuat data learning path...</p></StatePanel>
      ) : (
        <form onSubmit={handleSubmit} className="grid gap-x-5 lg:grid-cols-[minmax(0,2.2fr)_minmax(280px,1fr)] lg:grid-rows-[auto_1fr]">
          <div className="rounded-t-xl border border-line bg-white">
            <h2 className={heading}>Informasi dasar</h2>
            <div className="grid gap-5 p-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="name" className={labelStyle}>Nama learning path *</label>
                <input {...bind("name")} required autoFocus={retried} placeholder="Contoh: Full-Stack Web Developer" />
              </div>
              <div>
                <label htmlFor="path_category_id" className={labelStyle}>Kategori</label>
                <select id="path_category_id" value={form.path_category_id || ""} className={field}
                  onChange={event => setField("path_category_id", Number(event.target.value) || null)}>
                  <option value="">Pilih kategori</option>
                  {categoryOptions?.map(category => <option key={category.id} value={category.id}>{category.name}</option>)}
                </select>
                {!categoryOptions?.length && <p role="status" className="mt-1 text-sm text-muted-foreground">
                  {categoryOptions === null ? "Kategori gagal dimuat. Muat ulang halaman untuk mencoba lagi." :
                    categoryOptions ? "Belum ada kategori." : "Memuat kategori..."}
                </p>}
              </div>
              <div>
                <label htmlFor="author" className={labelStyle}>Penulis</label>
                <input {...bind("author")} placeholder="Nama penyusun atau tim pengajar" />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="category" className={labelStyle}>Kategori tambahan</label>
                <input {...bind("category")} placeholder="Pisahkan kategori dengan koma" />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="short_description" className={labelStyle}>Deskripsi singkat</label>
                <input {...bind("short_description")} placeholder="Ringkasan untuk kartu katalog" />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="description" className={labelStyle}>Deskripsi lengkap *</label>
                <textarea id="description" name="description" value={form.description}
                  onChange={event => setField("description", event.target.value)}
                  placeholder="Tuliskan tujuan belajar, prasyarat, dan keterampilan yang akan dipelajari."
                  className={`${field} min-h-36 py-3`} />
              </div>
            </div>
          </div>
          <div className="self-start border-x border-b border-line bg-white lg:row-span-2 lg:rounded-xl lg:border-t">
            <h2 className={heading}>Media learning path</h2>
            <div className="space-y-5 p-5">
              <ImageUrlField label="Gambar sampul" name="image" value={form.image} required
                onChange={value => setField("image", value)} onChoose={() => setPicker("image")} />
              <ImageUrlField label="Gambar latar" name="background_image" value={form.background_image}
                onChange={value => setField("background_image", value)} onChoose={() => setPicker("background_image")} />
              <div>
                <label htmlFor="url_trailer" className={labelStyle}>URL trailer</label>
                <input {...bind("url_trailer")} placeholder="Tempel tautan video" />
              </div>
            </div>
          </div>
          <footer className="flex flex-wrap justify-end gap-2 self-start rounded-b-xl border-x border-b border-line bg-white px-5 py-4">
            <Link href={listUrl} className={outline}>Batal</Link>
            <button type="submit" disabled={isSubmitting} className={primary}>
              <RiCheckLine size={16} aria-hidden />
              {isSubmitting ? "Menyimpan..." : editing ? "Simpan Perubahan" : "Simpan Learning Path"}
            </button>
          </footer>
        </form>
      )}
      {picker && <ImageSelector onClose={() => setPicker(null)} onSelect={image => selectImage(image.full_url)} />}
      <ToastContainer />
    </section>
  );
}
