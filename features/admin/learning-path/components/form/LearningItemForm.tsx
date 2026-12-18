"use client";

import { useState } from "react";
import Link from "next/link";
import { RiCheckLine } from "@remixicon/react";
import { primary, outline, StatePanel } from "../StatePanel";
import { field, heading, labelStyle } from "./ImageUrlField";
import "react-toastify/dist/ReactToastify.css";
import { ToastContainer } from "react-toastify";
import { useLearningItemForm } from "../../hooks/useLearningItemForm";
import type { LoadErrorKind } from "../../types";
import { LoadErrorNotice } from "../LoadErrorNotice";

const LOAD_ERROR_COPY: Record<LoadErrorKind, { title: string; description: string }> = {
  connection: {
    title: "Koneksi terputus",
    description:
      "Server tidak bisa dihubungi, jadi data learning item belum termuat. Formulir disembunyikan supaya data yang tersimpan tidak tertimpa. Periksa koneksi internet, lalu coba lagi.",
  },
  other: {
    title: "Data learning item tidak berhasil dimuat",
    description:
      "Learning item ini mungkin sudah dihapus, atau server sedang bermasalah. Formulir disembunyikan supaya data yang tersimpan tidak tertimpa. Coba lagi, atau kembali ke learning path.",
  },
};

export function LearningItemForm({ editing = false }: { editing?: boolean }) {
  const { form, setField, courses, errors, handleSubmit, isSubmitting, isLoading, loadError, retryLoad, retried, pathUrl } =
    useLearningItemForm(editing);

  const [query, setQuery] = useState("");
  const search = query.trim().toLowerCase();
  const options = courses.filter(course => course.title.toLowerCase().includes(search));

  return (
    <section className="min-w-0 text-ink">
      <header className="mb-6">
        <h1 className="!text-2xl font-bold leading-8">{editing ? "Edit" : "Tambah"} Kursus di Learning Path</h1>
        <p className="mt-1 !text-sm leading-5 text-slate-500">Pilih kursus dan tulis judul serta deskripsinya untuk silabus.</p>
      </header>
      {loadError ? (
        <StatePanel>
          <LoadErrorNotice kind={loadError} {...LOAD_ERROR_COPY[loadError]} busy={isLoading} onRetry={retryLoad}
            title={editing ? LOAD_ERROR_COPY[loadError].title : "Daftar kursus gagal dimuat"}
            description={editing ? LOAD_ERROR_COPY[loadError].description : "Server tidak mengirim daftar kursus. Periksa koneksi dan coba lagi."}
            backHref={pathUrl} backLabel="Kembali ke learning path" />
        </StatePanel>
      ) : isLoading ? (
        <StatePanel><p role="status">Memuat data kursus...</p></StatePanel>
      ) : (
        <form onSubmit={handleSubmit} className="overflow-hidden rounded-xl border border-line bg-white">
          <h2 className={heading}>Informasi kursus</h2>
          <div className="grid gap-5 p-6 sm:grid-cols-2">
            <div>
              <label htmlFor="title" className={labelStyle}>Judul *</label>
              <input id="title" name="title" className={field} required autoFocus={retried} value={form.title}
                onChange={event => setField("title", event.target.value)} />
              {errors.title && <p role="alert" className="text-danger">{errors.title}</p>}
            </div>
            <div>
              {!editing && (
                <div className="mb-5">
                  <label htmlFor="course-search" className={labelStyle}>Cari kursus</label>
                  <input id="course-search" type="search" placeholder="Ketik nama kursus" className={field}
                    value={query} onChange={event => { setQuery(event.target.value); setField("course_id", 0); }} />
                </div>
              )}
              <label htmlFor="courseId" className={labelStyle}>Kursus *</label>
              <select id="courseId" name="courseId" value={form.course_id || ""} required className={field}
                onChange={event => setField("course_id", Number(event.target.value))}>
                <option value="" disabled>Pilih kursus</option>
                {options.map(course => <option key={course.id} value={course.id}>{course.title}</option>)}
              </select>
              {!options.length && <p role="status" className="mt-2 text-sm text-muted-foreground">
                {courses.length ? "Tidak ada kursus yang cocok." : "Belum ada kursus."}
              </p>}
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="description" className={labelStyle}>Deskripsi *</label>
              <input id="description" name="description" required={!editing} className={field} value={form.description}
                onChange={event => setField("description", event.target.value)} />
              {errors.description && <p role="alert" className="text-danger">{errors.description}</p>}
            </div>
          </div>
          <footer className="flex flex-wrap justify-end gap-2 border-t border-line px-6 py-4">
            <Link href={pathUrl} className={outline}>Batal</Link>
            <button type="submit" className={primary} disabled={isSubmitting || !courses.length}>
              <RiCheckLine size={16} aria-hidden />{isSubmitting ? "Menyimpan..." : editing ? "Simpan Perubahan" : "Simpan Kursus"}
            </button>
          </footer>
        </form>
      )}
      <ToastContainer />
    </section>
  );
}
