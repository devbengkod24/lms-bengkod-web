"use client";

import React, { useEffect, useRef, useState } from "react";
import MediaPicker, { type MediaValue } from "./MediaPicker";

// ============================================================
// ICONS (inline SVG — no library imports)
// ============================================================
function CloseIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

function ChevronIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M6 9l6 6 6-6" />
    </svg>
  );
}

// ============================================================
// EXPORTED TYPES
// ============================================================
export interface EducationRef {
  id: string | number;
  name: string;
}

export interface Honor {
  id: string;
  title: string;
  relatedEducationId?: string;
  issuer: string;
  date?: string; // format: "Januari 2024"
  description?: string;
  media?: MediaValue;
}

// ============================================================
// CONSTANTS
// ============================================================
const MONTHS = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];
const CURRENT_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: 10 }, (_, i) => CURRENT_YEAR - i);

// ============================================================
// CUSTOM SELECT DROPDOWN — LinkedIn-style, NOT a native <select>
// ============================================================
interface SelectOption {
  value: string;
  label: string;
}

function SelectDropdown({
  id,
  label,
  value,
  options,
  placeholder,
  onChange,
}: {
  id: string;
  label?: string;
  value: string;
  options: SelectOption[];
  placeholder: string;
  onChange: (v: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  const selected = options.find((o) => o.value === value);

  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={id} className="block text-[14px] font-medium text-gray-700">
          {label}
        </label>
      )}
      <div ref={ref} className="relative">
        {/* Dark overlay when open */}
        {open && (
          <div
            className="fixed inset-0 z-40"
            onMouseDown={() => setOpen(false)}
            aria-hidden="true"
          />
        )}
        <button
          id={id}
          type="button"
          onClick={() => setOpen((o) => !o)}
          className={`relative z-50 w-full flex items-center justify-between gap-2 rounded-md border bg-white px-3.5 py-2.5 text-[15px] outline-none transition-all cursor-pointer ${
            open
              ? "border-[#1E3A8A] ring-1 ring-[#1E3A8A]"
              : "border-gray-300 hover:border-gray-400"
          }`}
          aria-haspopup="listbox"
          aria-expanded={open}
        >
          <span className={selected ? "text-gray-900" : "text-gray-400"}>
            {selected ? selected.label : placeholder}
          </span>
          <ChevronIcon
            className={`w-4 h-4 text-gray-400 flex-shrink-0 transition-transform ${open ? "rotate-180" : ""}`}
          />
        </button>

        {open && (
          <ul
            role="listbox"
            className="absolute z-50 left-0 right-0 mt-1 max-h-56 overflow-y-auto rounded-xl border border-gray-200 bg-white shadow-xl py-1"
          >
            {/* "Silakan pilih" / clear option */}
            <li
              role="option"
              aria-selected={!value}
              onMouseDown={(e) => {
                e.preventDefault();
                onChange("");
                setOpen(false);
              }}
              className="px-4 py-2.5 text-[14px] text-gray-400 cursor-pointer hover:bg-gray-50 flex items-center justify-between"
            >
              <span>{placeholder}</span>
              {!value && (
                <span className="text-[#1E3A8A] text-[12px] font-bold">✓</span>
              )}
            </li>
            {options.map((opt) => (
              <li
                key={opt.value}
                role="option"
                aria-selected={value === opt.value}
                onMouseDown={(e) => {
                  e.preventDefault();
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={`px-4 py-2.5 text-[14px] cursor-pointer transition-colors flex items-center justify-between ${
                  value === opt.value
                    ? "bg-blue-50 text-[#1E3A8A] font-semibold"
                    : "text-gray-800 hover:bg-gray-50"
                }`}
              >
                <span>{opt.label}</span>
                {value === opt.value && (
                  <span className="text-[#1E3A8A] text-[12px] font-bold">✓</span>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

// ============================================================
// FORM DRAFT TYPE
// ============================================================
interface HonorDraft {
  title: string;
  relatedEducationId: string;
  issuer: string;
  month: string;
  year: string;
  description: string;
  media: MediaValue;
}

const EMPTY_DRAFT: HonorDraft = {
  title: "",
  relatedEducationId: "",
  issuer: "",
  month: "",
  year: "",
  description: "",
  media: { linkUrl: "", imageUrl: "" },
};

// ============================================================
// PROPS
// ============================================================
interface AddHonorModalProps {
  open: boolean;
  educations?: EducationRef[];
  onClose: () => void;
  onSave: (honor: Honor) => void;
}

// ============================================================
// MAIN COMPONENT
// ============================================================
export default function AddHonorModal({
  open,
  educations = [],
  onClose,
  onSave,
}: AddHonorModalProps) {
  const [form, setForm] = useState<HonorDraft>(EMPTY_DRAFT);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitted, setSubmitted] = useState(false);
  const titleRef = useRef<HTMLInputElement | null>(null);

  // Reset on open
  useEffect(() => {
    if (open) {
      setForm(EMPTY_DRAFT);
      setTouched({});
      setSubmitted(false);
      setTimeout(() => titleRef.current?.focus(), 50);
    }
  }, [open]);

  // Escape key
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  // Body scroll lock
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  if (!open) return null;

  // ── Validation ──────────────────────────────────────────
  const errors: Record<string, string> = {
    title: form.title.trim() ? "" : "Judul penghargaan wajib diisi.",
    issuer: form.issuer.trim() ? "" : "Pemberi penghargaan wajib diisi.",
  };

  const showErr = (key: string) =>
    (touched[key] || submitted) ? (errors[key] ?? "") : "";

  // ── Helpers ─────────────────────────────────────────────
  const patch = (p: Partial<HonorDraft>) => setForm((f) => ({ ...f, ...p }));

  const blur = (key: string) =>
    setTouched((t) => ({ ...t, [key]: true }));

  const inputClass = (key: string) =>
    `w-full rounded-md border bg-white px-3.5 py-2.5 text-[15px] text-gray-900 placeholder:text-gray-400 outline-none transition-all ${
      showErr(key)
        ? "border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500"
        : "border-gray-300 hover:border-gray-400 focus:border-[#1E3A8A] focus:ring-1 focus:ring-[#1E3A8A]"
    }`;

  const monthOptions = MONTHS.map((m) => ({ value: m, label: m }));
  const yearOptions = YEARS.map((y) => ({ value: String(y), label: String(y) }));
  const educationOptions = educations.map((e) => ({
    value: String(e.id),
    label: e.name,
  }));

  // ── Submit ───────────────────────────────────────────────
  const submit = () => {
    setSubmitted(true);
    if (errors.title || errors.issuer) return;

    const date =
      form.month && form.year
        ? `${form.month} ${form.year}`
        : form.month || form.year || undefined;

    onSave({
      id: Date.now().toString(),
      title: form.title.trim(),
      relatedEducationId: form.relatedEducationId || undefined,
      issuer: form.issuer.trim(),
      date,
      description: form.description.trim() || undefined,
      media: form.media,
    });
  };

  return (
    <div
      className="fixed inset-0 z-[80] bg-gray-900/60 backdrop-blur-[2px] flex items-center justify-center p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <form
        id="modalAddHonorForm"
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-honor-title"
        noValidate
        autoComplete="off"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
        className="bg-white rounded-xl border border-gray-200/90 shadow-sm flex flex-col overflow-hidden"
        style={{ width: "90vw", maxWidth: "1024px", height: "min(92vh, 720px)" }}
      >
        {/* ── HEADER ─────────────────────────────────────── */}
        <div className="px-6 sm:px-8 py-5 border-b border-gray-200 flex items-center justify-between flex-shrink-0">
          <h2
            id="add-honor-title"
            className="text-[20px] font-bold text-gray-900 tracking-tight"
          >
            Tambah penghargaan
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-full flex items-center justify-center text-gray-400 hover:text-[#1E3A8A] hover:bg-blue-50 transition-colors cursor-pointer"
            aria-label="Tutup modal"
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>

        {/* ── BODY ───────────────────────────────────────── */}
        <div className="flex-1 overflow-y-auto px-6 sm:px-8 py-6 space-y-5">
          {/* 1. Judul / Posisi penghargaan */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="honor-title"
                className="block text-[14px] font-medium text-gray-700"
              >
                Judul penghargaan{" "}
                <span className="text-red-500 font-bold">*</span>
              </label>
              {showErr("title") && (
                <span className="text-[12px] text-red-600 font-medium">
                  {showErr("title")}
                </span>
              )}
            </div>
            <div className="relative">
              <input
                id="honor-title"
                ref={titleRef}
                type="text"
                autoComplete="off"
                maxLength={255}
                value={form.title}
                onChange={(e) => patch({ title: e.target.value })}
                onBlur={() => blur("title")}
                placeholder="Contoh: Top 1 Nasional – Best Developer Award"
                className={inputClass("title")}
              />
              <span className="absolute right-3 bottom-2.5 text-[11px] text-gray-400 tabular-nums pointer-events-none">
                {form.title.length}/255
              </span>
            </div>
            <p className="text-[12px] text-gray-500">Isi dengan judul dan/atau posisi, contoh: &quot;Juara 1 – Data Science Competition 2024&quot;</p>
          </div>

          {/* 3. Terkait dengan — SelectDropdown */}
          <div className="space-y-1.5">
            {educations.length === 0 ? (
              <>
                <label className="block text-[14px] font-medium text-gray-700">
                  Terkait dengan
                </label>
                <p className="text-[13px] text-gray-500 italic">
                  Tambahkan data pendidikan terlebih dahulu.
                </p>
              </>
            ) : (
              <SelectDropdown
                id="honor-education"
                label="Terkait dengan"
                value={form.relatedEducationId}
                options={educationOptions}
                placeholder="Silakan pilih"
                onChange={(v) => patch({ relatedEducationId: v })}
              />
            )}
          </div>

          {/* 4. Pemberi penghargaan */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="honor-issuer"
                className="block text-[14px] font-medium text-gray-700"
              >
                Pemberi penghargaan{" "}
                <span className="text-red-500 font-bold">*</span>
              </label>
              {showErr("issuer") && (
                <span className="text-[12px] text-red-600 font-medium">
                  {showErr("issuer")}
                </span>
              )}
            </div>
            <div className="relative">
              <input
                id="honor-issuer"
                type="text"
                autoComplete="off"
                maxLength={255}
                value={form.issuer}
                onChange={(e) => patch({ issuer: e.target.value })}
                onBlur={() => blur("issuer")}
                placeholder="Contoh: Kementerian Pendidikan"
                className={inputClass("issuer")}
              />
              <span className="absolute right-3 bottom-2.5 text-[11px] text-gray-400 tabular-nums pointer-events-none">
                {form.issuer.length}/255
              </span>
            </div>
          </div>

          {/* 5. Tanggal penerbitan — 2 SelectDropdown berdampingan */}
          <div className="space-y-1.5">
            <label className="block text-[14px] font-medium text-gray-700">
              Tanggal penerbitan
            </label>
            <div className="grid grid-cols-2 gap-3">
              <SelectDropdown
                id="honor-month"
                value={form.month}
                options={monthOptions}
                placeholder="Bulan"
                onChange={(v) => patch({ month: v })}
              />
              <SelectDropdown
                id="honor-year"
                value={form.year}
                options={yearOptions}
                placeholder="Tahun"
                onChange={(v) => patch({ year: v })}
              />
            </div>
          </div>

          {/* 6. Deskripsi */}
          <div className="space-y-1.5">
            <label
              htmlFor="honor-description"
              className="block text-[14px] font-medium text-gray-700"
            >
              Deskripsi
            </label>
            <textarea
              id="honor-description"
              rows={4}
              maxLength={2000}
              value={form.description}
              onChange={(e) => patch({ description: e.target.value })}
              placeholder="Ceritakan tentang penghargaan ini, pencapaian Anda, kompetisi yang diikuti, dan dampaknya..."
              style={{ resize: "none" }}
              className="w-full rounded-md border border-gray-300 hover:border-gray-400 focus:border-[#1E3A8A] focus:ring-1 focus:ring-[#1E3A8A] bg-white px-3.5 py-2.5 text-[15px] text-gray-900 placeholder:text-gray-400 outline-none transition-all leading-relaxed"
            />
            <div className="flex justify-end">
              <span className="text-[11px] text-gray-400 tabular-nums">
                {form.description.length}/2000
              </span>
            </div>
          </div>

          {/* 7. Media */}
          <div className="space-y-1.5">
            <MediaPicker
              value={form.media}
              onChange={(next) => patch({ media: next })}
              label="Media"
              max={5}
            />
          </div>
        </div>

        {/* ── FOOTER ─────────────────────────────────────── */}
        <div className="border-t border-gray-200 px-6 sm:px-8 py-3.5 bg-gray-50/50 flex items-center justify-end gap-3 flex-shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-full border border-gray-300 text-[14px] font-semibold text-gray-700 hover:bg-gray-100 hover:text-gray-900 transition-colors cursor-pointer"
          >
            Batal
          </button>
          <button
            type="submit"
            className="px-6 py-2 rounded-full bg-[#1E3A8A] hover:bg-[#1D4ED8] text-white text-[14px] font-semibold shadow-sm transition-colors cursor-pointer"
          >
            Simpan
          </button>
        </div>
      </form>
    </div>
  );
}

// Re-export for backward compatibility


// ============================================================
// ICONS
// ============================================================

function PlusIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}

function TrashIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
      <line x1="10" y1="11" x2="10" y2="17" />
      <line x1="14" y1="11" x2="14" y2="17" />
    </svg>
  );
}

function PencilIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  );
}


// ============================================================
// DATA KONSTAN
// ============================================================

// ============================================================
// CUSTOM SELECT DROPDOWN
// ============================================================
function SelectDropdown2({
  id,
  label,
  value,
  options,
  placeholder,
  onChange,
}: {
  id: string;
  label?: string;
  value: string;
  options: { value: string; label: string }[];
  placeholder: string;
  onChange: (v: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  const selected = options.find((o) => o.value === value);

  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={id} className="block text-[14px] font-medium text-gray-700">
          {label}
        </label>
      )}
      <div ref={ref} className="relative">
        <button
          id={id}
          type="button"
          onClick={() => setOpen((o) => !o)}
          className={`w-full flex items-center justify-between gap-2 rounded-md border bg-white px-3.5 py-2.5 text-[15px] outline-none transition-all cursor-pointer ${
            open ? "border-[#1E3A8A] ring-1 ring-[#1E3A8A]" : "border-gray-300 hover:border-gray-400"
          }`}
        >
          <span className={selected ? "text-gray-900" : "text-gray-400"}>
            {selected ? selected.label : placeholder}
          </span>
          <ChevronIcon className={`w-4 h-4 text-gray-400 flex-shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
        </button>
        {open && (
          <ul role="listbox" className="absolute z-50 left-0 right-0 mt-1 max-h-56 overflow-y-auto rounded-xl border border-gray-200 bg-white shadow-xl py-1">
            <li
              role="option"
              aria-selected={!value}
              onMouseDown={(e) => { e.preventDefault(); onChange(""); setOpen(false); }}
              className="px-4 py-2.5 text-[14px] text-gray-400 cursor-pointer hover:bg-gray-50 flex items-center justify-between"
            >
              <span>{placeholder}</span>
              {!value && <span className="text-[#1E3A8A] text-[12px]">✓</span>}
            </li>
            {options.map((opt) => (
              <li
                key={opt.value}
                role="option"
                aria-selected={value === opt.value}
                onMouseDown={(e) => { e.preventDefault(); onChange(opt.value); setOpen(false); }}
                className={`px-4 py-2.5 text-[14px] cursor-pointer transition-colors flex items-center justify-between ${
                  value === opt.value ? "bg-blue-50 text-[#1E3A8A] font-semibold" : "text-gray-800 hover:bg-gray-50"
                }`}
              >
                <span>{opt.label}</span>
                {value === opt.value && <span className="text-[12px]">✓</span>}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

// ============================================================
// FORM STATE
// ============================================================


function draftToHonor(draft: HonorDraft, id?: string): Honor {
  const date =
    draft.month && draft.year ? `${draft.month} ${draft.year}`
    : draft.month ? draft.month
    : draft.year ? draft.year
    : undefined;
  return {
    id: id ?? Date.now().toString(),
    title: draft.title.trim(),
    relatedEducationId: draft.relatedEducationId || undefined,
    issuer: draft.issuer.trim(),
    date,
    description: draft.description.trim() || undefined,
    media: draft.media,
  };
}

function honorToDraft(h: Honor): HonorDraft {
  let month = "";
  let year = "";
  if (h.date) {
    const parts = h.date.split(" ");
    if (parts.length === 2) { month = parts[0]; year = parts[1]; }
    else if (MONTHS.includes(parts[0])) month = parts[0];
    else year = parts[0];
  }
  return {
    title: h.title,
    relatedEducationId: h.relatedEducationId ?? "",
    issuer: h.issuer,
    month, year,
    description: h.description ?? "",
    media: h.media ?? { linkUrl: "", imageUrl: "" },
  };
}

// ============================================================
// FORM DETAIL PENGHARGAAN (inline, bukan modal terpisah)
// ============================================================
function HonorDetailForm({
  draft,
  onChange,
  showErr,
  educations,
}: {
  draft: HonorDraft;
  onChange: (patch: Partial<HonorDraft>) => void;
  showErr: (key: string) => string;
  educations: EducationRef[];
}) {
  const inputClass = (key: string) =>
    `w-full rounded-md border bg-white px-3.5 py-2.5 text-[15px] text-gray-900 placeholder:text-gray-400 outline-none transition-all ${
      showErr(key)
        ? "border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500"
        : "border-gray-300 hover:border-gray-400 focus:border-[#1E3A8A] focus:ring-1 focus:ring-[#1E3A8A]"
    }`;

  const monthOptions = MONTHS.map((m) => ({ value: m, label: m }));
  const yearOptions = YEARS.map((y) => ({ value: String(y), label: String(y) }));
  const educationOptions = educations.map((e) => ({ value: String(e.id), label: e.name }));

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {/* Judul */}
      <div className="space-y-1.5 sm:col-span-2">
        <div className="flex items-center justify-between">
          <label className="block text-[14px] font-medium text-gray-700">
            Judul penghargaan <span className="text-red-500">*</span>
          </label>
          {showErr("title") && <span className="text-[12px] text-red-600 font-medium">{showErr("title")}</span>}
        </div>
        <div className="relative">
          <input
            type="text"
            autoComplete="off"
            maxLength={255}
            value={draft.title}
            onChange={(e) => onChange({ title: e.target.value })}
            placeholder="Contoh: Juara 1 – Best Developer Award"
            className={inputClass("title")}
          />
          <span className="absolute right-3 bottom-2.5 text-[11px] text-gray-400 tabular-nums pointer-events-none">
            {draft.title.length}/255
          </span>
        </div>
        <p className="text-[12px] text-gray-500">Isi dengan judul dan/atau posisi, contoh: &quot;Juara 1 – Data Science Competition 2024&quot;</p>
      </div>

      {/* Terkait dengan */}
      <div className="space-y-1.5 sm:col-span-2">
        <SelectDropdown2
          id="honor-education"
          label="Terkait dengan"
          value={draft.relatedEducationId}
          options={educationOptions}
          placeholder={educations.length === 0 ? "Belum ada pendidikan" : "Silakan pilih"}
          onChange={(v) => onChange({ relatedEducationId: v })}
        />
        {educations.length === 0 && (
          <p className="text-[12px] text-gray-500">Tambahkan data pendidikan untuk menghubungkan penghargaan.</p>
        )}
      </div>

      {/* Pemberi penghargaan */}
      <div className="space-y-1.5 sm:col-span-2">
        <div className="flex items-center justify-between">
          <label className="block text-[14px] font-medium text-gray-700">
            Pemberi penghargaan <span className="text-red-500">*</span>
          </label>
          {showErr("issuer") && <span className="text-[12px] text-red-600 font-medium">{showErr("issuer")}</span>}
        </div>
        <div className="relative">
          <input
            type="text"
            autoComplete="off"
            maxLength={255}
            value={draft.issuer}
            onChange={(e) => onChange({ issuer: e.target.value })}
            placeholder="Contoh: Kementerian Pendidikan, Tech Summit Indonesia"
            className={inputClass("issuer")}
          />
          <span className="absolute right-3 bottom-2.5 text-[11px] text-gray-400 tabular-nums pointer-events-none">
            {draft.issuer.length}/255
          </span>
        </div>
      </div>

      {/* Tanggal penerbitan */}
      <div className="space-y-1.5 sm:col-span-2">
        <label className="block text-[14px] font-medium text-gray-700">Tanggal penerbitan</label>
        <div className="grid grid-cols-2 gap-3">
          <SelectDropdown2 id="honor-month" value={draft.month} options={monthOptions} placeholder="Bulan" onChange={(v) => onChange({ month: v })} />
          <SelectDropdown2 id="honor-year" value={draft.year} options={yearOptions} placeholder="Tahun" onChange={(v) => onChange({ year: v })} />
        </div>
      </div>

      {/* Deskripsi */}
      <div className="space-y-1.5 sm:col-span-2">
        <label className="block text-[14px] font-medium text-gray-700">Deskripsi</label>
        <textarea
          rows={4}
          maxLength={2000}
          value={draft.description}
          onChange={(e) => onChange({ description: e.target.value })}
          placeholder="Ceritakan tentang penghargaan ini, pencapaian Anda, dan kompetisi yang diikuti..."
          style={{ resize: "none" }}
          className="w-full rounded-md border border-gray-300 hover:border-gray-400 focus:border-[#1E3A8A] focus:ring-1 focus:ring-[#1E3A8A] bg-white px-3.5 py-2.5 text-[15px] text-gray-900 placeholder:text-gray-400 outline-none transition-all leading-relaxed"
        />
        <div className="flex justify-end">
          <span className="text-[11px] text-gray-400 tabular-nums">{draft.description.length}/2000</span>
        </div>
      </div>

      {/* Media */}
      <div className="sm:col-span-2">
        <MediaPicker value={draft.media} onChange={(next) => onChange({ media: next })} label="Media" max={5} />
      </div>
    </div>
  );
}

// ============================================================
// MODAL UTAMA — PERSIS SEPERTI EDIT PROYEK
// Daftar penghargaan di atas, form detail di bawah.
// Klik item → form terisi otomatis.
// ============================================================
export function EditHonorsModal({
  open,
  honors,
  educations = [],
  onClose,
  onSave,
}: {
  open: boolean;
  honors: Honor[];
  educations?: EducationRef[];
  onClose: () => void;
  onSave: (next: Honor[]) => void;
}) {
  const [draftList, setDraftList] = useState<Honor[]>(honors);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [form, setForm] = useState<HonorDraft | null>(null);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitted, setSubmitted] = useState(false);
  const titleRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      setDraftList(honors);
      // Pilih item pertama otomatis (seperti Edit Proyek)
      const first = honors[0] ?? null;
      setSelectedId(first?.id ?? null);
      setForm(first ? honorToDraft(first) : null);
      setTouched({});
      setSubmitted(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, [open]);

  if (!open) return null;

  const errors: Record<string, string> = {
    title: form?.title.trim() ? "" : "Judul penghargaan wajib diisi.",
    issuer: form?.issuer.trim() ? "" : "Pemberi penghargaan wajib diisi.",
  };

  const showErr = (key: string) => (touched[key] || submitted ? errors[key] ?? "" : "");

  // Pilih penghargaan dari daftar
  const selectHonor = (h: Honor) => {
    setSelectedId(h.id);
    setForm(honorToDraft(h));
    setTouched({});
    setSubmitted(false);
    setTimeout(() => titleRef.current?.focus(), 30);
  };

  // Terapkan perubahan form ke draftList
  const buildUpdated = (h: Honor): Honor => {
    if (!form) return h;
    return draftToHonor(form, h.id);
  };

  const applyToList = () => {
    setSubmitted(true);
    if (!form || !selectedId) return;
    if (errors.title || errors.issuer) return;
    setDraftList((list) => list.map((h) => (h.id === selectedId ? buildUpdated(h) : h)));
    setTouched({});
    setSubmitted(false);
  };

  // Tambah penghargaan baru kosong
  const addNew = () => {
    if (form && selectedId) {
      // Simpan perubahan yang sedang aktif dulu (silent, tanpa validasi)
      if (form.title.trim()) {
        setDraftList((list) => list.map((h) => (h.id === selectedId ? buildUpdated(h) : h)));
      }
    }
    const newHonor: Honor = {
      id: `honor-${Date.now()}`,
      title: "",
      issuer: "",
    };
    setDraftList((prev) => {
      const next = [...prev, newHonor];
      setSelectedId(newHonor.id);
      setForm(honorToDraft(newHonor));
      return next;
    });
    setTouched({});
    setSubmitted(false);
    setTimeout(() => titleRef.current?.focus(), 50);
  };

  // Hapus dari daftar
  const removeHonor = (id: string) => {
    const next = draftList.filter((h) => h.id !== id);
    setDraftList(next);
    if (selectedId === id) {
      const fallback = next[0] ?? null;
      setSelectedId(fallback?.id ?? null);
      setForm(fallback ? honorToDraft(fallback) : null);
      setTouched({});
      setSubmitted(false);
    }
  };

  const submit = () => {
    setSubmitted(true);
    if (form && selectedId) {
      if (errors.title || errors.issuer) return;
      const final = draftList.map((h) => (h.id === selectedId ? buildUpdated(h) : h));
      onSave(final);
    } else {
      onSave(draftList);
    }
  };

  const patch = (p: Partial<HonorDraft>) => setForm((f) => f ? { ...f, ...p } : f);

  return (
    <div
      className="fixed inset-0 z-[80] bg-gray-900/60 backdrop-blur-[2px] flex items-center justify-center p-4"
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <form
        id="modalEditHonorsForm"
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-honors-title"
        noValidate
        autoComplete="off"
        onSubmit={(e) => { e.preventDefault(); submit(); }}
        className="bg-white rounded-xl border border-gray-200/90 shadow-sm flex flex-col overflow-hidden"
        style={{ width: "90vw", maxWidth: "1024px", height: "min(92vh, 720px)" }}
      >
        {/* HEADER */}
        <div className="px-6 sm:px-8 py-5 border-b border-gray-200 flex items-center justify-between">
          <h2 id="edit-honors-title" className="text-[20px] font-bold text-gray-900 tracking-tight">
            Edit penghargaan
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-full flex items-center justify-center text-gray-400 hover:text-[#1E3A8A] hover:bg-blue-50 transition-colors cursor-pointer"
            aria-label="Tutup modal"
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>

        {/* BODY */}
        <div className="flex-1 overflow-y-auto px-6 sm:px-8 py-6 space-y-5">
          <p className="text-[14.5px] text-gray-500 leading-relaxed">
            Pilih penghargaan yang ingin diperbarui, ubah detailnya, lalu simpan. Anda juga dapat menghapus penghargaan dari daftar.
          </p>

          {draftList.length === 0 ? (
            /* State kosong — belum ada penghargaan */
            <div className="py-8 text-center">
              <p className="text-[14px] text-gray-500 italic mb-4">Belum ada penghargaan. Tambahkan yang pertama.</p>
              <button
                type="button"
                onClick={addNew}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#1E3A8A] hover:bg-[#1D4ED8] text-white text-[14px] font-semibold shadow-sm transition-colors cursor-pointer"
              >
                <PlusIcon className="w-4 h-4" />
                Tambah penghargaan
              </button>
            </div>
          ) : (
            <>
              {/* ── DAFTAR PENGHARGAAN (persis seperti "Proyek Anda") ── */}
              <div className="border-b border-gray-200 pb-5">
                <h3 className="text-[14px] font-semibold text-gray-900 mb-3">
                  Penghargaan Anda ({draftList.length})
                </h3>
                <div className="space-y-2">
                  {draftList.map((h, idx) => {
                    const active = h.id === selectedId;
                    return (
                      <div
                        key={h.id}
                        className={`flex items-center justify-between p-3 rounded-lg border transition-colors ${
                          active ? "border-blue-300 bg-blue-50" : "border-gray-200 bg-gray-50 hover:bg-gray-100"
                        }`}
                      >
                        {/* Klik baris → isi form */}
                        <button
                          type="button"
                          onClick={() => selectHonor(h)}
                          className="flex items-center gap-3 flex-1 min-w-0 text-left cursor-pointer"
                        >
                          <div className="w-6 h-6 rounded-full bg-[#1E3A8A] text-white text-[12px] font-semibold flex items-center justify-center flex-shrink-0">
                            {idx + 1}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-[14px] font-medium text-gray-900 truncate">
                              {/* Tampilkan nilai form aktif secara realtime */}
                              {active && form ? (form.title || "Penghargaan baru") : (h.title || "Penghargaan baru")}
                            </p>
                            <p className="text-[12px] text-gray-500 truncate">
                              {active && form
                                ? [form.issuer, form.month && form.year ? `${form.month} ${form.year}` : form.month || form.year].filter(Boolean).join(" · ")
                                : [h.issuer, h.date].filter(Boolean).join(" · ")}
                            </p>
                          </div>
                          {active && (
                            <span className="ml-2 flex-shrink-0 text-[#1E3A8A]">
                              <PencilIcon className="w-4 h-4" />
                            </span>
                          )}
                        </button>

                        {/* Hapus */}
                        <button
                          type="button"
                          onClick={() => removeHonor(h.id)}
                          className="ml-2 p-1.5 rounded-full text-gray-400 hover:text-red-600 hover:bg-red-50 transition cursor-pointer flex-shrink-0"
                          title="Hapus penghargaan"
                        >
                          <TrashIcon className="w-4 h-4" />
                        </button>
                      </div>
                    );
                  })}
                </div>

                {/* Tombol tambah baru */}
                <button
                  type="button"
                  onClick={addNew}
                  className="mt-3 inline-flex items-center gap-2 px-4 py-2 rounded-full border border-gray-300 text-[13px] font-semibold text-gray-600 hover:bg-gray-50 hover:border-[#1E3A8A]/40 hover:text-[#1E3A8A] transition-colors cursor-pointer"
                >
                  <PlusIcon className="w-3.5 h-3.5" />
                  Tambah penghargaan baru
                </button>
              </div>

              {/* ── FORM DETAIL PENGHARGAAN TERPILIH ── */}
              {form && (
                <div className="space-y-4">
                  <h3 className="text-[14px] font-semibold text-gray-900">Detail penghargaan terpilih</h3>

                  <HonorDetailForm
                    draft={form}
                    onChange={patch}
                    showErr={showErr}
                    educations={educations}
                  />


                </div>
              )}
            </>
          )}
        </div>

        {/* FOOTER */}
        <div className="border-t border-gray-200 px-6 sm:px-8 py-3.5 bg-gray-50/50 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-full border border-gray-300 text-[14px] font-semibold text-gray-700 hover:bg-gray-100 hover:text-gray-900 transition-colors cursor-pointer"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={draftList.length === 0}
            className="px-6 py-2 rounded-full bg-[#1E3A8A] hover:bg-[#1D4ED8] text-white text-[14px] font-semibold shadow-sm transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Simpan
          </button>
        </div>
      </form>
    </div>
  );
}
