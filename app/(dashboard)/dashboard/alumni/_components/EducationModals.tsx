"use client";

import React, { useEffect, useRef, useState } from "react";
import { suggestInstitutions } from "./EducationLogo";
import EducationLogo from "./EducationLogo";

// ============================================================
// ICONS
// ============================================================
function CloseIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

function ChevronIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 9l6 6 6-6" />
    </svg>
  );
}

// ============================================================
// TIPE
// ============================================================
export interface EducationItem {
  id: number;
  name: string;
  major: string;
  degree?: string;
  period: string;
  tags: string[];
  logoUrl?: string;
  isCurrent?: boolean;
  startMonth?: string;
  startYear?: string;
  endMonth?: string;
  endYear?: string;
}

// ============================================================
// KONSTAN
// ============================================================
const MONTHS = [
  "Januari","Februari","Maret","April","Mei","Juni",
  "Juli","Agustus","September","Oktober","November","Desember",
];
const CURRENT_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: 12 }, (_, i) => CURRENT_YEAR + 2 - i);

// ============================================================
// CUSTOM DROPDOWN
// ============================================================
function SelectDropdown({
  id, label, value, options, placeholder, onChange,
}: {
  id: string; label?: string; value: string;
  options: { value: string; label: string }[];
  placeholder: string; onChange: (v: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const h = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [open]);

  const sel = options.find((o) => o.value === value);

  return (
    <div className="space-y-1.5">
      {label && <label htmlFor={id} className="block text-[14px] font-medium text-gray-700">{label}</label>}
      <div ref={ref} className="relative">
        <button
          id={id} type="button"
          onClick={() => setOpen((o) => !o)}
          className={`w-full flex items-center justify-between gap-2 rounded-md border bg-white px-3.5 py-2.5 text-[15px] outline-none transition-all cursor-pointer ${
            open ? "border-[#1E3A8A] ring-1 ring-[#1E3A8A]" : "border-gray-300 hover:border-gray-400"
          }`}
        >
          <span className={sel ? "text-gray-900" : "text-gray-400"}>{sel ? sel.label : placeholder}</span>
          <ChevronIcon className={`w-4 h-4 text-gray-400 flex-shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
        </button>
        {open && (
          <ul role="listbox" className="absolute z-50 left-0 right-0 mt-1 max-h-56 overflow-y-auto rounded-xl border border-gray-200 bg-white shadow-xl py-1">
            <li role="option" aria-selected={!value}
              onMouseDown={(e) => { e.preventDefault(); onChange(""); setOpen(false); }}
              className="px-4 py-2.5 text-[14px] text-gray-400 cursor-pointer hover:bg-gray-50 flex items-center justify-between"
            >
              <span>{placeholder}</span>
              {!value && <span className="text-[#1E3A8A] text-[12px] font-bold">✓</span>}
            </li>
            {options.map((opt) => (
              <li key={opt.value} role="option" aria-selected={value === opt.value}
                onMouseDown={(e) => { e.preventDefault(); onChange(opt.value); setOpen(false); }}
                className={`px-4 py-2.5 text-[14px] cursor-pointer transition-colors flex items-center justify-between ${
                  value === opt.value ? "bg-blue-50 text-[#1E3A8A] font-semibold" : "text-gray-800 hover:bg-gray-50"
                }`}
              >
                <span>{opt.label}</span>
                {value === opt.value && <span className="text-[12px] font-bold">✓</span>}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

// ============================================================
// FORM DRAFT
// ============================================================
interface Draft {
  name: string;
  major: string;
  degree: string;
  isCurrent: boolean;
  startMonth: string;
  startYear: string;
  endMonth: string;
  endYear: string;
  tags: string[];
}

const EMPTY: Draft = {
  name: "", major: "", degree: "",
  isCurrent: false,
  startMonth: "", startYear: "",
  endMonth: "", endYear: "",
  tags: [],
};

// ============================================================
// HELPER — buat string period
// ============================================================
function buildPeriod(draft: Draft): string {
  const start = [draft.startMonth, draft.startYear].filter(Boolean).join(" ");
  const end = draft.isCurrent ? "Sekarang" : [draft.endMonth, draft.endYear].filter(Boolean).join(" ");
  if (!start && !end) return "";
  if (!start) return end;
  if (!end) return start;
  return `${start} – ${end}`;
}

// ============================================================
// MODAL TAMBAH PENDIDIKAN
// ============================================================
export default function AddEducationModal({
  open,
  nextId,
  onClose,
  onSave,
}: {
  open: boolean;
  nextId: number;
  onClose: () => void;
  onSave: (edu: EducationItem) => void;
}) {
  const [form, setForm] = useState<Draft>(EMPTY);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitted, setSubmitted] = useState(false);
  const [tagInput, setTagInput] = useState("");
  const [openSuggest, setOpenSuggest] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);
  const instWrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) {
      setForm(EMPTY);
      setTouched({});
      setSubmitted(false);
      setTagInput("");
      setOpenSuggest(false);
      setTimeout(() => nameRef.current?.focus(), 50);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, [open]);

  // Tutup daftar saran saat klik di luar
  useEffect(() => {
    if (!openSuggest) return;
    const h = (e: MouseEvent) => {
      if (instWrapRef.current && !instWrapRef.current.contains(e.target as Node)) setOpenSuggest(false);
    };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [openSuggest]);

  if (!open) return null;

  const patch = (p: Partial<Draft>) => setForm((f) => ({ ...f, ...p }));
  const blur = (k: string) => setTouched((t) => ({ ...t, [k]: true }));

  const errors: Record<string, string> = {
    name: form.name.trim() ? "" : "Institusi wajib diisi.",
    major: form.major.trim() ? "" : "Jurusan wajib diisi.",
  };
  const showErr = (k: string) => (touched[k] || submitted) ? (errors[k] ?? "") : "";

  const monthOptions = MONTHS.map((m) => ({ value: m, label: m }));
  const yearOptions = YEARS.map((y) => ({ value: String(y), label: String(y) }));
  const suggestions = openSuggest ? suggestInstitutions(form.name, 6) : [];

  const inputClass = (k: string) =>
    `w-full rounded-md border bg-white px-3.5 py-2.5 text-[15px] text-gray-900 placeholder:text-gray-400 outline-none transition-all ${
      showErr(k)
        ? "border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500"
        : "border-gray-300 hover:border-gray-400 focus:border-[#1E3A8A] focus:ring-1 focus:ring-[#1E3A8A]"
    }`;

  const addTag = (raw: string) => {
    const t = raw.trim();
    if (!t) return;
    setForm((f) => (f.tags.includes(t) ? f : { ...f, tags: [...f.tags, t] }));
    setTagInput("");
  };
  const removeTag = (t: string) => setForm((f) => ({ ...f, tags: f.tags.filter((x) => x !== t) }));

  const submit = () => {
    setSubmitted(true);
    if (errors.name || errors.major) return;
    onSave({
      id: nextId,
      name: form.name.trim(),
      major: form.major.trim(),
      degree: form.degree.trim(),
      period: buildPeriod(form) || "–",
      tags: form.tags,
      logoUrl: "",
      isCurrent: form.isCurrent,
      startMonth: form.startMonth || undefined,
      startYear: form.startYear || undefined,
      endMonth: form.isCurrent ? undefined : (form.endMonth || undefined),
      endYear: form.isCurrent ? undefined : (form.endYear || undefined),
    });
  };

  return (
    <div
      className="fixed inset-0 z-[80] bg-gray-900/60 backdrop-blur-[2px] flex items-center justify-center p-4"
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <form
        role="dialog" aria-modal="true" aria-labelledby="add-edu-title"
        noValidate autoComplete="off"
        onSubmit={(e) => { e.preventDefault(); submit(); }}
        className="bg-white rounded-xl border border-gray-200/90 shadow-sm flex flex-col overflow-hidden"
        style={{ width: "90vw", maxWidth: "1024px", height: "min(92vh, 720px)" }}
      >
        {/* HEADER */}
        <div className="px-6 sm:px-8 py-5 border-b border-gray-200 flex items-center justify-between flex-shrink-0">
          <h2 id="add-edu-title" className="text-[20px] font-bold text-gray-900 tracking-tight">
            Tambah pendidikan
          </h2>
          <button type="button" onClick={onClose}
            className="w-10 h-10 rounded-full flex items-center justify-center text-gray-400 hover:text-[#1E3A8A] hover:bg-blue-50 transition-colors cursor-pointer"
            aria-label="Tutup modal"
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>

        {/* BODY */}
        <div className="flex-1 overflow-y-auto px-6 sm:px-8 py-6 space-y-5">

          {/* Institusi — dengan logo otomatis & saran */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="edu-name" className="block text-[14px] font-medium text-gray-700">
                Institusi <span className="text-red-500">*</span>
              </label>
              {showErr("name") && <span className="text-[12px] text-red-600 font-medium">{showErr("name")}</span>}
            </div>
            <div ref={instWrapRef} className="relative">
              <div className="flex items-center gap-3">
                {/* Logo otomatis */}
                <div className="w-12 h-12 rounded-lg overflow-hidden border border-gray-200 bg-gray-50 flex items-center justify-center flex-shrink-0">
                  {form.name.trim() ? (
                    <EducationLogo name={form.name} textClassName="text-[15px]" />
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" className="text-gray-300">
                      <path d="M12 3L2 9l10 6 10-6-10-6zM2 17l10 6 10-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  )}
                </div>
                <input
                  id="edu-name" ref={nameRef} type="text" autoComplete="off"
                  role="combobox" aria-expanded={suggestions.length > 0}
                  value={form.name}
                  onChange={(e) => { patch({ name: e.target.value }); setOpenSuggest(true); }}
                  onFocus={() => setOpenSuggest(true)}
                  onBlur={() => blur("name")}
                  placeholder="Contoh: Universitas Airlangga"
                  className={inputClass("name")}
                />
              </div>

              {/* Saran institusi */}
              {suggestions.length > 0 && (
                <ul role="listbox" className="absolute z-50 left-[60px] right-0 mt-1 rounded-xl border border-gray-200 bg-white shadow-xl py-1 overflow-hidden">
                  {suggestions.map((s) => (
                    <li key={s.name} role="option" aria-selected={form.name === s.name}
                      onMouseDown={(e) => { e.preventDefault(); patch({ name: s.name }); setOpenSuggest(false); blur("name"); }}
                      className="px-4 py-2.5 text-[14px] cursor-pointer transition-colors flex items-center gap-3 text-gray-800 hover:bg-gray-50"
                    >
                      <span className="w-7 h-7 rounded-md overflow-hidden border border-gray-200 bg-gray-50 flex items-center justify-center flex-shrink-0">
                        <EducationLogo name={s.name} textClassName="text-[10px]" />
                      </span>
                      <span className="truncate">{s.name}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <p className="text-[12px] text-gray-400">
              Logo terisi otomatis dari nama institusi. Bila belum tepat, klik logo pada kartu untuk menggantinya.
            </p>
          </div>

          {/* Jurusan */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="edu-major" className="block text-[14px] font-medium text-gray-700">
                Jurusan <span className="text-red-500">*</span>
              </label>
              {showErr("major") && <span className="text-[12px] text-red-600 font-medium">{showErr("major")}</span>}
            </div>
            <input
              id="edu-major" type="text" autoComplete="off"
              value={form.major}
              onChange={(e) => patch({ major: e.target.value })}
              onBlur={() => blur("major")}
              placeholder="Contoh: Informatika"
              className={inputClass("major")}
            />
          </div>

          {/* Gelar */}
          <div className="space-y-1.5">
            <label htmlFor="edu-degree" className="block text-[14px] font-medium text-gray-700">Gelar</label>
            <input
              id="edu-degree" type="text" autoComplete="off"
              value={form.degree}
              onChange={(e) => patch({ degree: e.target.value })}
              placeholder="Contoh: S1, S2, SMA/SMK"
              className="w-full rounded-md border border-gray-300 hover:border-gray-400 focus:border-[#1E3A8A] focus:ring-1 focus:ring-[#1E3A8A] bg-white px-3.5 py-2.5 text-[15px] text-gray-900 placeholder:text-gray-400 outline-none transition-all"
            />
          </div>

          {/* Saat ini bersekolah di sini */}
          <div>
            <label className="flex items-center gap-3 cursor-pointer group w-fit">
              <div
                onClick={() => patch({ isCurrent: !form.isCurrent })}
                className={`w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 transition-colors cursor-pointer ${
                  form.isCurrent ? "bg-[#1E3A8A] border-[#1E3A8A] text-white" : "border-gray-300 bg-white"
                }`}
              >
                {form.isCurrent && (
                  <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                )}
              </div>
              <span className="text-[15px] text-gray-800 group-hover:text-gray-900">
                Saat ini saya bersekolah di sini
              </span>
            </label>
          </div>

          {/* Tanggal mulai */}
          <div className="space-y-1.5">
            <label className="block text-[14px] font-medium text-gray-700">Tanggal mulai</label>
            <div className="grid grid-cols-2 gap-3">
              <SelectDropdown
                id="edu-start-month" value={form.startMonth}
                options={monthOptions} placeholder="Bulan"
                onChange={(v) => patch({ startMonth: v })}
              />
              <SelectDropdown
                id="edu-start-year" value={form.startYear}
                options={yearOptions} placeholder="Tahun"
                onChange={(v) => patch({ startYear: v })}
              />
            </div>
          </div>

          {/* Tanggal berakhir — disembunyikan jika masih berlangsung */}
          {!form.isCurrent && (
            <div className="space-y-1.5">
              <label className="block text-[14px] font-medium text-gray-700">Tanggal berakhir</label>
              <div className="grid grid-cols-2 gap-3">
                <SelectDropdown
                  id="edu-end-month" value={form.endMonth}
                  options={monthOptions} placeholder="Bulan"
                  onChange={(v) => patch({ endMonth: v })}
                />
                <SelectDropdown
                  id="edu-end-year" value={form.endYear}
                  options={yearOptions} placeholder="Tahun"
                  onChange={(v) => patch({ endYear: v })}
                />
              </div>
            </div>
          )}

          {/* Mata kuliah relevan */}
          <div className="space-y-1.5">
            <label htmlFor="edu-tag" className="block text-[14px] font-medium text-gray-700">
              Mata kuliah relevan
            </label>
            <input
              id="edu-tag" type="text" autoComplete="off"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") { e.preventDefault(); addTag(tagInput); }
                else if (e.key === "Backspace" && !tagInput && form.tags.length) removeTag(form.tags[form.tags.length - 1]);
              }}
              placeholder="Ketik lalu tekan Enter (mis. Machine Learning)"
              className="w-full rounded-md border border-gray-300 hover:border-gray-400 focus:border-[#1E3A8A] focus:ring-1 focus:ring-[#1E3A8A] bg-white px-3.5 py-2.5 text-[15px] text-gray-900 placeholder:text-gray-400 outline-none transition-all"
            />
            {form.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {form.tags.map((t) => (
                  <span key={t} className="inline-flex items-center gap-1.5 h-8 pl-3.5 pr-2 rounded-full bg-blue-50 border border-blue-100 text-[#1E3A8A] text-[13px] font-semibold">
                    {t}
                    <button type="button" onClick={() => removeTag(t)}
                      className="w-5 h-5 rounded-full flex items-center justify-center text-[#1E3A8A]/60 hover:text-[#1E3A8A] hover:bg-blue-100 transition-colors cursor-pointer"
                      aria-label={`Hapus ${t}`}
                    >
                      <CloseIcon className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* FOOTER */}
        <div className="border-t border-gray-200 px-6 sm:px-8 py-3.5 bg-gray-50/50 flex items-center justify-end gap-3 flex-shrink-0">
          <button type="button" onClick={onClose}
            className="px-5 py-2 rounded-full border border-gray-300 text-[14px] font-semibold text-gray-700 hover:bg-gray-100 hover:text-gray-900 transition-colors cursor-pointer"
          >
            Batal
          </button>
          <button type="submit"
            className="px-6 py-2 rounded-full bg-[#1E3A8A] hover:bg-[#1D4ED8] text-white text-[14px] font-semibold shadow-sm transition-colors cursor-pointer"
          >
            Simpan
          </button>
        </div>
      </form>
    </div>
  );
}

// re-export agar page.tsx bisa import dari sini


// ============================================================
// ICONS
// ============================================================

function TrashIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
      <line x1="10" y1="11" x2="10" y2="17" /><line x1="14" y1="11" x2="14" y2="17" />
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
// KONSTAN
// ============================================================

// ============================================================
// CUSTOM SELECT DROPDOWN
// ============================================================
function SelectDropdown2({
  id, label, value, options, placeholder, onChange,
}: {
  id: string; label?: string; value: string;
  options: { value: string; label: string }[];
  placeholder: string; onChange: (v: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [open]);
  const sel = options.find((o) => o.value === value);
  return (
    <div className="space-y-1.5">
      {label && <label htmlFor={id} className="block text-[14px] font-medium text-gray-700">{label}</label>}
      <div ref={ref} className="relative">
        <button id={id} type="button" onClick={() => setOpen((o) => !o)}
          className={`w-full flex items-center justify-between gap-2 rounded-md border bg-white px-3.5 py-2.5 text-[15px] outline-none transition-all cursor-pointer ${open ? "border-[#1E3A8A] ring-1 ring-[#1E3A8A]" : "border-gray-300 hover:border-gray-400"}`}
        >
          <span className={sel ? "text-gray-900" : "text-gray-400"}>{sel ? sel.label : placeholder}</span>
          <ChevronIcon className={`w-4 h-4 text-gray-400 flex-shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
        </button>
        {open && (
          <ul role="listbox" className="absolute z-50 left-0 right-0 mt-1 max-h-56 overflow-y-auto rounded-xl border border-gray-200 bg-white shadow-xl py-1">
            <li role="option" aria-selected={!value}
              onMouseDown={(e) => { e.preventDefault(); onChange(""); setOpen(false); }}
              className="px-4 py-2.5 text-[14px] text-gray-400 cursor-pointer hover:bg-gray-50 flex items-center justify-between"
            >
              <span>{placeholder}</span>
              {!value && <span className="text-[#1E3A8A] text-[12px] font-bold">✓</span>}
            </li>
            {options.map((opt) => (
              <li key={opt.value} role="option" aria-selected={value === opt.value}
                onMouseDown={(e) => { e.preventDefault(); onChange(opt.value); setOpen(false); }}
                className={`px-4 py-2.5 text-[14px] cursor-pointer transition-colors flex items-center justify-between ${value === opt.value ? "bg-blue-50 text-[#1E3A8A] font-semibold" : "text-gray-800 hover:bg-gray-50"}`}
              >
                <span>{opt.label}</span>
                {value === opt.value && <span className="text-[12px] font-bold">✓</span>}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

// ============================================================
// FORM DRAFT
// ============================================================

function eduToDraft(e: EducationItem): Draft {
  return {
    name: e.name,
    major: e.major,
    degree: e.degree ?? "",
    isCurrent: e.isCurrent ?? false,
    startMonth: e.startMonth ?? "",
    startYear: e.startYear ?? "",
    endMonth: e.endMonth ?? "",
    endYear: e.endYear ?? "",
    tags: e.tags ?? [],
  };
}

function buildPeriod2(d: Draft): string {
  const start = [d.startMonth, d.startYear].filter(Boolean).join(" ");
  const end = d.isCurrent ? "Sekarang" : [d.endMonth, d.endYear].filter(Boolean).join(" ");
  if (!start && !end) return "–";
  if (!start) return end;
  if (!end) return start;
  return `${start} – ${end}`;
}

// ============================================================
// MODAL EDIT PENDIDIKAN
// Layout: daftar pendidikan (klik untuk pilih) → form detail di bawah
// Hapus di tiap item → sama persis seperti EditOrganizationModal
// ============================================================
export function EditEducationModal({
  open,
  educations,
  onClose,
  onSave,
}: {
  open: boolean;
  educations: EducationItem[];
  onClose: () => void;
  onSave: (next: EducationItem[]) => void;
}) {
  const [list, setList] = useState<EducationItem[]>(educations);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [form, setForm] = useState<Draft | null>(null);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitted, setSubmitted] = useState(false);
  const [tagInput, setTagInput] = useState("");
  const [openSuggest, setOpenSuggest] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);
  const instWrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) {
      setList(educations);
      const first = educations[0] ?? null;
      setSelectedId(first?.id ?? null);
      setForm(first ? eduToDraft(first) : null);
      setTouched({});
      setSubmitted(false);
      setTagInput("");
      setOpenSuggest(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, [open]);

  useEffect(() => {
    if (!openSuggest) return;
    const h = (e: MouseEvent) => {
      if (instWrapRef.current && !instWrapRef.current.contains(e.target as Node)) setOpenSuggest(false);
    };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [openSuggest]);

  if (!open) return null;

  const patch = (p: Partial<Draft>) => setForm((f) => f ? { ...f, ...p } : f);
  const blur = (k: string) => setTouched((t) => ({ ...t, [k]: true }));

  const errors: Record<string, string> = {
    name: form?.name.trim() ? "" : "Institusi wajib diisi.",
    major: form?.major.trim() ? "" : "Jurusan wajib diisi.",
  };
  const showErr = (k: string) => (touched[k] || submitted) ? (errors[k] ?? "") : "";

  const monthOptions = MONTHS.map((m) => ({ value: m, label: m }));
  const yearOptions = YEARS.map((y) => ({ value: String(y), label: String(y) }));
  const suggestions = openSuggest && form ? suggestInstitutions(form.name, 6) : [];

  const inputClass = (k: string) =>
    `w-full rounded-md border bg-white px-3.5 py-2.5 text-[15px] text-gray-900 placeholder:text-gray-400 outline-none transition-all ${
      showErr(k)
        ? "border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500"
        : "border-gray-300 hover:border-gray-400 focus:border-[#1E3A8A] focus:ring-1 focus:ring-[#1E3A8A]"
    }`;

  // Pilih pendidikan dari daftar
  const selectEdu = (e: EducationItem) => {
    setSelectedId(e.id);
    setForm(eduToDraft(e));
    setTouched({});
    setSubmitted(false);
    setTagInput("");
    setOpenSuggest(false);
    setTimeout(() => nameRef.current?.focus(), 30);
  };

  const addTag = (raw: string) => {
    const t = raw.trim();
    if (!t) return;
    setForm((f) => (f && !f.tags.includes(t) ? { ...f, tags: [...f.tags, t] } : f));
    setTagInput("");
  };
  const removeTag = (t: string) => setForm((f) => (f ? { ...f, tags: f.tags.filter((x) => x !== t) } : f));

  // Bangun EducationItem dari form aktif
  const buildUpdated = (e: EducationItem): EducationItem => {
    if (!form) return e;
    return {
      ...e,
      name: form.name.trim(),
      major: form.major.trim(),
      degree: form.degree.trim(),
      period: buildPeriod2(form),
      tags: form.tags,
      isCurrent: form.isCurrent,
      startMonth: form.startMonth || undefined,
      startYear: form.startYear || undefined,
      endMonth: form.isCurrent ? undefined : (form.endMonth || undefined),
      endYear: form.isCurrent ? undefined : (form.endYear || undefined),
    };
  };

  // Terapkan perubahan ke list
  const applyToList = () => {
    setSubmitted(true);
    if (!form || selectedId === null) return;
    if (errors.name || errors.major) return;
    setList((prev) => prev.map((e) => (e.id === selectedId ? buildUpdated(e) : e)));
    setTouched({});
    setSubmitted(false);
  };

  // Hapus pendidikan dari list
  const removeEdu = (id: number) => {
    const next = list.filter((e) => e.id !== id);
    setList(next);
    if (selectedId === id) {
      const fallback = next[0] ?? null;
      setSelectedId(fallback?.id ?? null);
      setForm(fallback ? eduToDraft(fallback) : null);
      setTouched({});
      setSubmitted(false);
    }
  };

  const submit = () => {
    setSubmitted(true);
    if (form && selectedId !== null) {
      if (errors.name || errors.major) return;
      onSave(list.map((e) => (e.id === selectedId ? buildUpdated(e) : e)));
    } else {
      onSave(list);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[80] bg-gray-900/60 backdrop-blur-[2px] flex items-center justify-center p-4"
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <form
        role="dialog" aria-modal="true" aria-labelledby="edit-edu-title"
        noValidate autoComplete="off"
        onSubmit={(e) => { e.preventDefault(); submit(); }}
        className="bg-white rounded-xl border border-gray-200/90 shadow-sm flex flex-col overflow-hidden"
        style={{ width: "90vw", maxWidth: "1024px", height: "min(92vh, 720px)" }}
      >
        {/* HEADER */}
        <div className="px-6 sm:px-8 py-5 border-b border-gray-200 flex items-center justify-between flex-shrink-0">
          <h2 id="edit-edu-title" className="text-[20px] font-bold text-gray-900 tracking-tight">
            Edit pendidikan
          </h2>
          <button type="button" onClick={onClose}
            className="w-10 h-10 rounded-full flex items-center justify-center text-gray-400 hover:text-[#1E3A8A] hover:bg-blue-50 transition-colors cursor-pointer"
            aria-label="Tutup modal"
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>

        {/* BODY */}
        <div className="flex-1 overflow-y-auto px-6 sm:px-8 py-6 space-y-5">
          <p className="text-[14.5px] text-gray-500 leading-relaxed">
            Pilih pendidikan yang ingin diperbarui, ubah detailnya, lalu simpan. Anda juga dapat menghapus pendidikan dari daftar.
          </p>

          {list.length === 0 ? (
            <p className="text-[14px] text-gray-500 italic py-4 text-center">
              Belum ada pendidikan untuk diedit.
            </p>
          ) : (
            <>
              {/* ── DAFTAR PENDIDIKAN ── */}
              <div className="border-b border-gray-200 pb-5">
                <h3 className="text-[14px] font-semibold text-gray-900 mb-3">
                  Pendidikan Anda ({list.length})
                </h3>
                <div className="space-y-2">
                  {list.map((e, idx) => {
                    const active = e.id === selectedId;
                    return (
                      <div
                        key={e.id}
                        className={`flex items-center justify-between p-3 rounded-lg border transition-colors ${
                          active ? "border-blue-300 bg-blue-50" : "border-gray-200 bg-gray-50 hover:bg-gray-100"
                        }`}
                      >
                        {/* Klik baris → isi form */}
                        <button
                          type="button"
                          onClick={() => selectEdu(e)}
                          className="flex items-center gap-3 flex-1 min-w-0 text-left cursor-pointer"
                        >
                          <div className="w-6 h-6 rounded-full bg-[#1E3A8A] text-white text-[12px] font-semibold flex items-center justify-center flex-shrink-0">
                            {idx + 1}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-[14px] font-medium text-gray-900 truncate">
                              {active && form ? (form.name || e.name) : e.name}
                            </p>
                            <p className="text-[12px] text-gray-500 truncate">
                              {active && form ? (form.major || e.major) : e.major}
                              {(active && form ? (form.startMonth || form.startYear) : (e.startMonth || e.startYear)) && (
                                <span className="ml-1">
                                  · {active && form
                                    ? [form.startMonth, form.startYear].filter(Boolean).join(" ")
                                    : [e.startMonth, e.startYear].filter(Boolean).join(" ")}
                                </span>
                              )}
                            </p>
                          </div>
                          {active && (
                            <span className="ml-2 flex-shrink-0 text-[#1E3A8A]">
                              <PencilIcon className="w-4 h-4" />
                            </span>
                          )}
                        </button>

                        {/* Tombol hapus */}
                        <button
                          type="button"
                          onClick={() => removeEdu(e.id)}
                          className="ml-2 p-1.5 rounded-full text-gray-400 hover:text-red-600 hover:bg-red-50 transition cursor-pointer flex-shrink-0"
                          title="Hapus pendidikan"
                        >
                          <TrashIcon className="w-4 h-4" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* ── FORM DETAIL TERPILIH ── */}
              {form && (
                <div className="space-y-4">
                  <h3 className="text-[14px] font-semibold text-gray-900">Detail pendidikan terpilih</h3>

                  {/* Institusi */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label htmlFor="edit-edu-name" className="block text-[14px] font-medium text-gray-700">
                        Institusi <span className="text-red-500">*</span>
                      </label>
                      {showErr("name") && <span className="text-[12px] text-red-600 font-medium">{showErr("name")}</span>}
                    </div>
                    <div ref={instWrapRef} className="relative">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-lg overflow-hidden border border-gray-200 bg-gray-50 flex items-center justify-center flex-shrink-0">
                          {form.name.trim() ? (
                            <EducationLogo name={form.name} textClassName="text-[15px]" />
                          ) : (
                            <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" className="text-gray-300">
                              <path d="M12 3L2 9l10 6 10-6-10-6zM2 17l10 6 10-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                            </svg>
                          )}
                        </div>
                        <input
                          id="edit-edu-name" ref={nameRef} type="text" autoComplete="off"
                          role="combobox" aria-expanded={suggestions.length > 0}
                          value={form.name}
                          onChange={(ev) => { patch({ name: ev.target.value }); setOpenSuggest(true); }}
                          onFocus={() => setOpenSuggest(true)}
                          onBlur={() => blur("name")}
                          placeholder="Contoh: Universitas Airlangga"
                          className={inputClass("name")}
                        />
                      </div>
                      {suggestions.length > 0 && (
                        <ul role="listbox" className="absolute z-50 left-[60px] right-0 mt-1 rounded-xl border border-gray-200 bg-white shadow-xl py-1 overflow-hidden">
                          {suggestions.map((s) => (
                            <li key={s.name} role="option" aria-selected={form.name === s.name}
                              onMouseDown={(ev) => { ev.preventDefault(); patch({ name: s.name }); setOpenSuggest(false); blur("name"); }}
                              className="px-4 py-2.5 text-[14px] cursor-pointer transition-colors flex items-center gap-3 text-gray-800 hover:bg-gray-50"
                            >
                              <span className="w-7 h-7 rounded-md overflow-hidden border border-gray-200 bg-gray-50 flex items-center justify-center flex-shrink-0">
                                <EducationLogo name={s.name} textClassName="text-[10px]" />
                              </span>
                              <span className="truncate">{s.name}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>

                  {/* Jurusan */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label htmlFor="edit-edu-major" className="block text-[14px] font-medium text-gray-700">
                        Jurusan <span className="text-red-500">*</span>
                      </label>
                      {showErr("major") && <span className="text-[12px] text-red-600 font-medium">{showErr("major")}</span>}
                    </div>
                    <input
                      id="edit-edu-major" type="text" autoComplete="off"
                      value={form.major}
                      onChange={(ev) => patch({ major: ev.target.value })}
                      onBlur={() => blur("major")}
                      placeholder="Contoh: Informatika"
                      className={inputClass("major")}
                    />
                  </div>

                  {/* Gelar */}
                  <div className="space-y-1.5">
                    <label htmlFor="edit-edu-degree" className="block text-[14px] font-medium text-gray-700">Gelar</label>
                    <input
                      id="edit-edu-degree" type="text" autoComplete="off"
                      value={form.degree}
                      onChange={(ev) => patch({ degree: ev.target.value })}
                      placeholder="Contoh: S1, S2, SMA/SMK"
                      className="w-full rounded-md border border-gray-300 hover:border-gray-400 focus:border-[#1E3A8A] focus:ring-1 focus:ring-[#1E3A8A] bg-white px-3.5 py-2.5 text-[15px] text-gray-900 placeholder:text-gray-400 outline-none transition-all"
                    />
                  </div>

                  {/* Saat ini bersekolah di sini */}
                  <div>
                    <label className="flex items-center gap-3 cursor-pointer group w-fit">
                      <div
                        onClick={() => patch({ isCurrent: !form.isCurrent })}
                        className={`w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 transition-colors cursor-pointer ${
                          form.isCurrent ? "bg-[#1E3A8A] border-[#1E3A8A] text-white" : "border-gray-300 bg-white"
                        }`}
                      >
                        {form.isCurrent && (
                          <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                        )}
                      </div>
                      <span className="text-[15px] text-gray-800 group-hover:text-gray-900">
                        Saat ini saya bersekolah di sini
                      </span>
                    </label>
                  </div>

                  {/* Tanggal mulai */}
                  <div className="space-y-1.5">
                    <label className="block text-[14px] font-medium text-gray-700">Tanggal mulai</label>
                    <div className="grid grid-cols-2 gap-3">
                      <SelectDropdown2 id="edit-edu-start-month" value={form.startMonth} options={monthOptions} placeholder="Bulan" onChange={(v) => patch({ startMonth: v })} />
                      <SelectDropdown2 id="edit-edu-start-year" value={form.startYear} options={yearOptions} placeholder="Tahun" onChange={(v) => patch({ startYear: v })} />
                    </div>
                  </div>

                  {/* Tanggal berakhir */}
                  {!form.isCurrent && (
                    <div className="space-y-1.5">
                      <label className="block text-[14px] font-medium text-gray-700">Tanggal berakhir</label>
                      <div className="grid grid-cols-2 gap-3">
                        <SelectDropdown2 id="edit-edu-end-month" value={form.endMonth} options={monthOptions} placeholder="Bulan" onChange={(v) => patch({ endMonth: v })} />
                        <SelectDropdown2 id="edit-edu-end-year" value={form.endYear} options={yearOptions} placeholder="Tahun" onChange={(v) => patch({ endYear: v })} />
                      </div>
                    </div>
                  )}

                  {/* Mata kuliah relevan */}
                  <div className="space-y-1.5">
                    <label htmlFor="edit-edu-tag" className="block text-[14px] font-medium text-gray-700">Mata kuliah relevan</label>
                    <input
                      id="edit-edu-tag" type="text" autoComplete="off"
                      value={tagInput}
                      onChange={(ev) => setTagInput(ev.target.value)}
                      onKeyDown={(ev) => {
                        if (ev.key === "Enter") { ev.preventDefault(); addTag(tagInput); }
                        else if (ev.key === "Backspace" && !tagInput && form.tags.length) removeTag(form.tags[form.tags.length - 1]);
                      }}
                      placeholder="Ketik lalu tekan Enter (mis. Machine Learning)"
                      className="w-full rounded-md border border-gray-300 hover:border-gray-400 focus:border-[#1E3A8A] focus:ring-1 focus:ring-[#1E3A8A] bg-white px-3.5 py-2.5 text-[15px] text-gray-900 placeholder:text-gray-400 outline-none transition-all"
                    />
                    {form.tags.length > 0 && (
                      <div className="flex flex-wrap gap-2 pt-1">
                        {form.tags.map((t) => (
                          <span key={t} className="inline-flex items-center gap-1.5 h-8 pl-3.5 pr-2 rounded-full bg-blue-50 border border-blue-100 text-[#1E3A8A] text-[13px] font-semibold">
                            {t}
                            <button type="button" onClick={() => removeTag(t)}
                              className="w-5 h-5 rounded-full flex items-center justify-center text-[#1E3A8A]/60 hover:text-[#1E3A8A] hover:bg-blue-100 transition-colors cursor-pointer"
                              aria-label={`Hapus ${t}`}
                            >
                              <CloseIcon className="w-3 h-3" />
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>


                </div>
              )}
            </>
          )}
        </div>

        {/* FOOTER */}
        <div className="border-t border-gray-200 px-6 sm:px-8 py-3.5 bg-gray-50/50 flex items-center justify-end gap-3 flex-shrink-0">
          <button type="button" onClick={onClose}
            className="px-5 py-2 rounded-full border border-gray-300 text-[14px] font-semibold text-gray-700 hover:bg-gray-100 hover:text-gray-900 transition-colors cursor-pointer"
          >
            Batal
          </button>
          <button type="submit" disabled={list.length === 0}
            className="px-6 py-2 rounded-full bg-[#1E3A8A] hover:bg-[#1D4ED8] text-white text-[14px] font-semibold shadow-sm transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Simpan
          </button>
        </div>
      </form>
    </div>
  );
}
