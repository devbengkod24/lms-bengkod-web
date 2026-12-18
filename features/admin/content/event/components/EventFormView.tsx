"use client";
import { useState } from "react";
import Link from "next/link";
import { RiCheckLine, RiUpload2Line } from "@remixicon/react";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import ImageSelector from "@/features/shared/components/ImageSelector";
import { useEventForm } from "../hooks/useEventForm";
const field =
  "block h-[42px] w-full rounded-lg border border-lineStrong bg-white px-3.5 text-sm text-ink placeholder:text-muted-foreground focus:border-navy700 focus:outline-none focus:ring-2 focus:ring-navy100";
export function EventFormView({ eventId }: { eventId?: number }) {
  const { isEditing, isLoading, loadError, retryLoad, isSubmitting, form, updateField, handleSubmit, listUrl } =
    useEventForm(eventId);
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);
  return (
    <section className="min-w-0 text-ink">
      <header className="mb-5">
        <h1 className="!text-2xl !font-bold !leading-8 text-ink">
          {isEditing ? "Edit Event" : "Tambah Event"}
        </h1>
        <p className="mt-1 !text-sm leading-5 text-muted-foreground">
          {isEditing
            ? "Perbarui informasi agenda kegiatan atau kompetisi Bengkel Koding"
            : "Publikasikan agenda kegiatan atau kompetisi baru untuk sivitas Bengkel Koding"}
        </p>
      </header>
      {loadError ? (
          <div role="alert" className="rounded-xl border border-line bg-white p-8 text-center text-sm">
            <p>Data event gagal dimuat. Muat ulang data sebelum mengedit.</p>
            <button type="button" className="mt-4 rounded-lg bg-navy800 px-4 py-2 text-white" onClick={retryLoad}>
              Coba Lagi
            </button>
          </div>
        ) : isLoading ? (
        <div
          role="status"
          className="rounded-xl border border-line bg-white py-16 text-center text-sm text-muted-foreground"
        >
          Memuat data event...
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]"
        >
          <div className="overflow-hidden rounded-xl border border-line bg-white">
            <div className="border-b border-line px-5 py-4 sm:px-6">
              <h2 className="!text-base !font-bold !leading-6 text-ink">Informasi event</h2>
            </div>
            <div className="space-y-4 p-5 sm:p-6">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label htmlFor="event-title" className="mb-1.5 block text-xs font-semibold text-ink">
                    Judul event <span className="text-danger">*</span>
                  </label>
                  <input
                    id="event-title"
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => updateField("title", e.target.value)}
                    placeholder="Contoh: Bengkod Bootcamp 2026"
                    className={field}
                  />
                </div>
                <div>
                  <label htmlFor="event-date" className="mb-1.5 block text-xs font-semibold text-ink">
                    Tanggal event <span className="text-danger">*</span>
                  </label>
                  <input
                    id="event-date"
                    type="date"
                    required
                    value={form.dateEvent}
                    onChange={(e) => updateField("dateEvent", e.target.value)}
                    className={field}
                  />
                </div>
              </div>
              <div>
                <label htmlFor="event-desc" className="mb-1.5 block text-xs font-semibold text-ink">
                  Deskripsi <span className="text-danger">*</span>
                </label>
                <textarea
                  id="event-desc"
                  required
                  rows={6}
                  maxLength={500}
                  value={form.description}
                  onChange={(e) => updateField("description", e.target.value)}
                  placeholder="Tuliskan rincian acara, persyaratan peserta, dan jadwal pelaksanaan..."
                  className="block min-h-[160px] w-full rounded-lg border border-lineStrong bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-muted-foreground focus:border-navy700 focus:outline-none focus:ring-2 focus:ring-navy100"
                />
                <div className="mt-1.5 text-right text-xs text-muted-foreground">
                  {form.description.length} / 500 karakter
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
                <RiCheckLine size={16} aria-hidden />
                {isSubmitting ? "Menyimpan..." : isEditing ? "Simpan Perubahan" : "Simpan Event"}
              </button>
            </footer>
          </div>
          <div className="overflow-hidden rounded-xl border border-line bg-white">
            <div className="border-b border-line px-5 py-4 sm:px-6">
              <h2 className="!text-base !font-bold !leading-6 text-ink">Poster event (wajib)</h2>
            </div>
            <div className="space-y-3 p-5 sm:p-6">
              <div>
                <p className="!text-xs font-semibold text-ink">
                  Gambar <span className="text-danger">*</span>
                </p>
                <p className="mt-0.5 !text-xs text-muted-foreground">
                  Poster atau banner publikasi kegiatan
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsImageModalOpen(true)}
                className="flex min-h-[210px] w-full flex-col items-center justify-center gap-2.5 overflow-hidden rounded-xl border border-dashed border-lineStrong bg-slate-50/70 p-4 text-center transition-colors hover:border-navy700 hover:bg-navy50/40"
              >
                {form.posterUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={form.posterUrl}
                    alt="Preview poster event"
                    className="max-h-[200px] w-full rounded-lg object-contain"
                  />
                ) : (
                  <>
                    <span className="inline-grid size-10 place-items-center rounded-lg border border-line bg-white text-navy800">
                      <RiUpload2Line size={18} aria-hidden />
                    </span>
                    <div>
                      <p className="!text-[13px] font-semibold text-ink">
                        Klik untuk memilih gambar poster
                      </p>
                      <p className="mt-0.5 !text-xs text-muted-foreground">
                        PNG, JPG, atau WEBP dari galeri aset
                      </p>
                    </div>
                  </>
                )}
              </button>
              <div>
                <label htmlFor="event-poster-url" className="mb-1 block text-xs font-medium text-muted-foreground">
                  Atau tempel URL gambar
                </label>
                <input
                  id="event-poster-url"
                  type="url"
                  value={form.posterUrl}
                  onChange={(e) => updateField("posterUrl", e.target.value)}
                  placeholder="https://..."
                  className="block h-9 w-full rounded-lg border border-line bg-white px-3 text-xs text-ink placeholder:text-muted-foreground focus:border-navy700 focus:outline-none focus:ring-2 focus:ring-navy100"
                />
              </div>
            </div>
          </div>
        </form>
      )}
      {isImageModalOpen && (
        <ImageSelector
          onClose={() => setIsImageModalOpen(false)}
          onSelect={(img) => {
            updateField("posterUrl", img.full_url);
            setIsImageModalOpen(false);
          }}
        />
      )}
      <ToastContainer />
    </section>
  );
}
