"use client";

import { useEffect, useState } from "react";
import { RiCheckLine, RiCloseLine, RiHome4Line } from "@remixicon/react";
import type { FaqFormValues } from "../types";

interface Props {
  isOpen: boolean;
  isSubmitting: boolean;
  initialValues: FaqFormValues;
  onClose: () => void;
  onSave: (values: FaqFormValues) => void;
}

export function FaqFormModal({
  isOpen,
  isSubmitting,
  initialValues,
  onClose,
  onSave,
}: Props) {
  const [values, setValues] = useState<FaqFormValues>(initialValues);

  useEffect(() => {
    if (isOpen) setValues(initialValues);
  }, [isOpen, initialValues]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isEditing = Boolean(values.id);

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="faq-modal-title"
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-line bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-line px-6 py-5">
          <div>
            <h2 id="faq-modal-title" className="!text-lg !font-bold !leading-6 text-ink">
              {isEditing ? "Edit FAQ" : "Tambah FAQ"}
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              {isEditing
                ? "Perbarui pertanyaan umum dan atur penampilannya"
                : "Tambahkan pertanyaan umum dan atur penampilannya"}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal"
            className="inline-grid size-8 place-items-center rounded-lg border border-line bg-white text-muted-foreground hover:bg-slate-100 hover:text-ink"
          >
            <RiCloseLine size={18} aria-hidden />
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSave(values);
          }}
        >
          <div className="space-y-4 p-6">
            <div>
              <label htmlFor="faq-question" className="mb-1.5 block text-xs font-semibold text-ink">
                Pertanyaan <span className="text-danger">*</span>
              </label>
              <input
                id="faq-question"
                type="text"
                required
                value={values.question}
                onChange={(e) => setValues((v) => ({ ...v, question: e.target.value }))}
                placeholder="Contoh: Bagaimana cara mengunduh sertifikat kursus?"
                className="block h-[42px] w-full rounded-lg border border-lineStrong bg-white px-3.5 text-sm text-ink placeholder:text-muted-foreground focus:border-navy700 focus:outline-none focus:ring-2 focus:ring-navy100"
              />
            </div>

            <div>
              <label htmlFor="faq-answer" className="mb-1.5 block text-xs font-semibold text-ink">
                Jawaban <span className="text-danger">*</span>
              </label>
              <textarea
                id="faq-answer"
                required
                rows={4}
                value={values.answer}
                onChange={(e) => setValues((v) => ({ ...v, answer: e.target.value }))}
                placeholder="Tuliskan jawaban lengkap dengan bahasa yang mudah dipahami..."
                className="block min-h-[120px] w-full rounded-lg border border-lineStrong bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-muted-foreground focus:border-navy700 focus:outline-none focus:ring-2 focus:ring-navy100"
              />
            </div>

            <div className="flex items-center justify-between gap-3 rounded-xl border border-navy100 bg-navy50/60 px-4 py-3">
              <div className="flex items-center gap-3">
                <span className="inline-grid size-8 shrink-0 place-items-center rounded-lg border border-line bg-white text-navy800">
                  <RiHome4Line size={16} aria-hidden />
                </span>
                <div>
                  <p className="text-xs font-semibold text-ink">Tampilkan di Homepage</p>
                  <p className="text-[11px] text-muted-foreground">
                    Pertanyaan ini ikut muncul pada seksi FAQ halaman utama
                  </p>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={values.showOnHomepage}
                aria-label="Tampilkan di Homepage"
                onClick={() =>
                  setValues((v) => ({ ...v, showOnHomepage: !v.showOnHomepage }))
                }
                className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                  values.showOnHomepage ? "bg-navy800" : "bg-slate-300"
                }`}
              >
                <span
                  className={`inline-block size-4 transform rounded-full bg-white transition-transform ${
                    values.showOnHomepage ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </div>
          </div>

          <div className="flex justify-end gap-2.5 border-t border-line bg-slate-50/70 px-6 py-4 text-[13px]">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="h-[38px] rounded-lg border border-lineStrong bg-white px-4 font-medium text-ink hover:bg-navy50 disabled:opacity-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex h-[38px] items-center gap-1.5 rounded-lg bg-navy800 px-4 font-semibold text-white hover:bg-navy700 disabled:opacity-50"
            >
              <RiCheckLine size={16} aria-hidden />
              {isSubmitting ? "Menyimpan..." : isEditing ? "Simpan Perubahan" : "Simpan FAQ"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
