"use client";

import React, { useEffect, useRef, useState } from "react";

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
export interface EducationRef {
  id: string | number;
  name: string;
}

export interface OrganizationItem {
  id: number;
  abbr: string;
  name: string;
  role: string;
  period: string;
  affiliated: string;
  tags: string[];
  desc: string;
  logoUrl?: string;
  // Fields baru
  relatedEducationId?: string;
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
const YEARS = Array.from({ length: 10 }, (_, i) => CURRENT_YEAR - i);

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
  role: string;
  relatedEducationId: string;
  isCurrent: boolean;
  startMonth: string;
  startYear: string;
  endMonth: string;
  endYear: string;
  desc: string;
}

const EMPTY: Draft = {
  name: "", role: "", relatedEducationId: "",
  isCurrent: false,
  startMonth: "", startYear: "",
  endMonth: "", endYear: "",
  desc: "",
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
// MODAL TAMBAH ORGANISASI
// ============================================================
export default function AddOrganizationModal({
  open,
  nextId,
  educations = [],
  onClose,
  onSave,
}: {
  open: boolean;
  nextId: number;
  educations?: EducationRef[];
  onClose: () => void;
  onSave: (org: OrganizationItem) => void;
}) {
  const [form, setForm] = useState<Draft>(EMPTY);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitted, setSubmitted] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setForm(EMPTY);
      setTouched({});
      setSubmitted(false);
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

  if (!open) return null;

  const patch = (p: Partial<Draft>) => setForm((f) => ({ ...f, ...p }));
  const blur = (k: string) => setTouched((t) => ({ ...t, [k]: true }));

  const errors: Record<string, string> = {
    name: form.name.trim() ? "" : "Nama organisasi wajib diisi.",
    role: form.role.trim() ? "" : "Posisi yang dijabat wajib diisi.",
  };
  const showErr = (k: string) => (touched[k] || submitted) ? (errors[k] ?? "") : "";

  const monthOptions = MONTHS.map((m) => ({ value: m, label: m }));
  const yearOptions = YEARS.map((y) => ({ value: String(y), label: String(y) }));
  const eduOptions = educations.map((e) => ({ value: String(e.id), label: e.name }));

  const inputClass = (k: string) =>
    `w-full rounded-md border bg-white px-3.5 py-2.5 text-[15px] text-gray-900 placeholder:text-gray-400 outline-none transition-all ${
      showErr(k)
        ? "border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500"
        : "border-gray-300 hover:border-gray-400 focus:border-[#1E3A8A] focus:ring-1 focus:ring-[#1E3A8A]"
    }`;

  const submit = () => {
    setSubmitted(true);
    if (errors.name || errors.role) return;
    const relatedEdu = educations.find((e) => String(e.id) === form.relatedEducationId);
    onSave({
      id: nextId,
      abbr: form.name.trim().split(" ").map((w) => w[0]).slice(0, 3).join("").toUpperCase(),
      name: form.name.trim(),
      role: form.role.trim(),
      period: buildPeriod(form) || "–",
      affiliated: relatedEdu?.name ?? "",
      tags: [],
      desc: form.desc.trim(),
      logoUrl: "",
      relatedEducationId: form.relatedEducationId || undefined,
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
        role="dialog" aria-modal="true" aria-labelledby="add-org-title"
        noValidate autoComplete="off"
        onSubmit={(e) => { e.preventDefault(); submit(); }}
        className="bg-white rounded-xl border border-gray-200/90 shadow-sm flex flex-col overflow-hidden"
        style={{ width: "90vw", maxWidth: "1024px", height: "min(92vh, 720px)" }}
      >
        {/* HEADER */}
        <div className="px-6 sm:px-8 py-5 border-b border-gray-200 flex items-center justify-between flex-shrink-0">
          <h2 id="add-org-title" className="text-[20px] font-bold text-gray-900 tracking-tight">
            Tambah organisasi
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

          {/* Nama organisasi */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="org-name" className="block text-[14px] font-medium text-gray-700">
                Nama organisasi <span className="text-red-500">*</span>
              </label>
              {showErr("name") && <span className="text-[12px] text-red-600 font-medium">{showErr("name")}</span>}
            </div>
            <input
              id="org-name" ref={nameRef} type="text" autoComplete="off"
              value={form.name}
              onChange={(e) => patch({ name: e.target.value })}
              onBlur={() => blur("name")}
              placeholder="Contoh: Himpunan Mahasiswa Informatika"
              className={inputClass("name")}
            />
          </div>

          {/* Posisi yang dijabat */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="org-role" className="block text-[14px] font-medium text-gray-700">
                Posisi yang dijabat <span className="text-red-500">*</span>
              </label>
              {showErr("role") && <span className="text-[12px] text-red-600 font-medium">{showErr("role")}</span>}
            </div>
            <input
              id="org-role" type="text" autoComplete="off"
              value={form.role}
              onChange={(e) => patch({ role: e.target.value })}
              onBlur={() => blur("role")}
              placeholder="Contoh: Ketua Umum, Staff Divisi Riset"
              className={inputClass("role")}
            />
          </div>

          {/* Terkait dengan (education) */}
          <div className="space-y-1.5">
            {educations.length === 0 ? (
              <>
                <label className="block text-[14px] font-medium text-gray-700">Terkait dengan</label>
                <p className="text-[13px] text-gray-500 italic">Tambahkan data pendidikan terlebih dahulu.</p>
              </>
            ) : (
              <SelectDropdown
                id="org-education"
                label="Terkait dengan"
                value={form.relatedEducationId}
                options={eduOptions}
                placeholder="Silakan pilih"
                onChange={(v) => patch({ relatedEducationId: v })}
              />
            )}
          </div>

          {/* Masih menjadi anggota */}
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
                Masih menjadi anggota
              </span>
            </label>
          </div>

          {/* Tanggal mulai */}
          <div className="space-y-1.5">
            <label className="block text-[14px] font-medium text-gray-700">Tanggal mulai</label>
            <div className="grid grid-cols-2 gap-3">
              <SelectDropdown
                id="org-start-month" value={form.startMonth}
                options={monthOptions} placeholder="Bulan"
                onChange={(v) => patch({ startMonth: v })}
              />
              <SelectDropdown
                id="org-start-year" value={form.startYear}
                options={yearOptions} placeholder="Tahun"
                onChange={(v) => patch({ startYear: v })}
              />
            </div>
          </div>

          {/* Tanggal berakhir — disembunyikan jika masih aktif */}
          {!form.isCurrent && (
            <div className="space-y-1.5">
              <label className="block text-[14px] font-medium text-gray-700">Tanggal berakhir</label>
              <div className="grid grid-cols-2 gap-3">
                <SelectDropdown
                  id="org-end-month" value={form.endMonth}
                  options={monthOptions} placeholder="Bulan"
                  onChange={(v) => patch({ endMonth: v })}
                />
                <SelectDropdown
                  id="org-end-year" value={form.endYear}
                  options={yearOptions} placeholder="Tahun"
                  onChange={(v) => patch({ endYear: v })}
                />
              </div>
            </div>
          )}

          {/* Deskripsi */}
          <div className="space-y-1.5">
            <label htmlFor="org-desc" className="block text-[14px] font-medium text-gray-700">
              Deskripsi
            </label>
            <textarea
              id="org-desc" rows={4} maxLength={2000}
              value={form.desc}
              onChange={(e) => patch({ desc: e.target.value })}
              placeholder="Ceritakan kegiatan, pencapaian, dan peran Anda di organisasi ini..."
              style={{ resize: "none" }}
              className="w-full rounded-md border border-gray-300 hover:border-gray-400 focus:border-[#1E3A8A] focus:ring-1 focus:ring-[#1E3A8A] bg-white px-3.5 py-2.5 text-[15px] text-gray-900 placeholder:text-gray-400 outline-none transition-all leading-relaxed"
            />
            <div className="flex justify-end">
              <span className="text-[11px] text-gray-400 tabular-nums">{form.desc.length}/2000</span>
            </div>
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

function orgToDraft(org: OrganizationItem): Draft {
  return {
    name: org.name,
    role: org.role,
    relatedEducationId: org.relatedEducationId ?? "",
    isCurrent: org.isCurrent ?? false,
    startMonth: org.startMonth ?? "",
    startYear: org.startYear ?? "",
    endMonth: org.endMonth ?? "",
    endYear: org.endYear ?? "",
    desc: org.desc,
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
// MODAL EDIT ORGANISASI
// Layout: daftar org (klik untuk pilih) → form detail di bawah
// Hapus di tiap item → sama persis seperti EditProjectModal
// ============================================================
export function EditOrganizationModal({
  open,
  organizations,
  educations = [],
  onClose,
  onSave,
}: {
  open: boolean;
  organizations: OrganizationItem[];
  educations?: EducationRef[];
  onClose: () => void;
  onSave: (next: OrganizationItem[]) => void;
}) {
  const [list, setList] = useState<OrganizationItem[]>(organizations);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [form, setForm] = useState<Draft | null>(null);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitted, setSubmitted] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setList(organizations);
      const first = organizations[0] ?? null;
      setSelectedId(first?.id ?? null);
      setForm(first ? orgToDraft(first) : null);
      setTouched({});
      setSubmitted(false);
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

  if (!open) return null;

  const patch = (p: Partial<Draft>) => setForm((f) => f ? { ...f, ...p } : f);
  const blur = (k: string) => setTouched((t) => ({ ...t, [k]: true }));

  const errors: Record<string, string> = {
    name: form?.name.trim() ? "" : "Nama organisasi wajib diisi.",
    role: form?.role.trim() ? "" : "Posisi yang dijabat wajib diisi.",
  };
  const showErr = (k: string) => (touched[k] || submitted) ? (errors[k] ?? "") : "";

  const monthOptions = MONTHS.map((m) => ({ value: m, label: m }));
  const yearOptions = YEARS.map((y) => ({ value: String(y), label: String(y) }));
  const eduOptions = educations.map((e) => ({ value: String(e.id), label: e.name }));

  const inputClass = (k: string) =>
    `w-full rounded-md border bg-white px-3.5 py-2.5 text-[15px] text-gray-900 placeholder:text-gray-400 outline-none transition-all ${
      showErr(k)
        ? "border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500"
        : "border-gray-300 hover:border-gray-400 focus:border-[#1E3A8A] focus:ring-1 focus:ring-[#1E3A8A]"
    }`;

  // Pilih org dari daftar
  const selectOrg = (org: OrganizationItem) => {
    setSelectedId(org.id);
    setForm(orgToDraft(org));
    setTouched({});
    setSubmitted(false);
    setTimeout(() => nameRef.current?.focus(), 30);
  };

  // Bangun OrganizationItem dari form aktif
  const buildUpdated = (org: OrganizationItem): OrganizationItem => {
    if (!form) return org;
    const relatedEdu = educations.find((e) => String(e.id) === form.relatedEducationId);
    return {
      ...org,
      name: form.name.trim(),
      abbr: form.name.trim().split(" ").map((w) => w[0]).slice(0, 3).join("").toUpperCase(),
      role: form.role.trim(),
      period: buildPeriod2(form),
      affiliated: relatedEdu?.name ?? org.affiliated,
      desc: form.desc.trim(),
      relatedEducationId: form.relatedEducationId || undefined,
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
    if (errors.name || errors.role) return;
    setList((prev) => prev.map((o) => (o.id === selectedId ? buildUpdated(o) : o)));
    setTouched({});
    setSubmitted(false);
  };

  // Hapus org dari list
  const removeOrg = (id: number) => {
    const next = list.filter((o) => o.id !== id);
    setList(next);
    if (selectedId === id) {
      const fallback = next[0] ?? null;
      setSelectedId(fallback?.id ?? null);
      setForm(fallback ? orgToDraft(fallback) : null);
      setTouched({});
      setSubmitted(false);
    }
  };

  const submit = () => {
    setSubmitted(true);
    if (form && selectedId !== null) {
      if (errors.name || errors.role) return;
      onSave(list.map((o) => (o.id === selectedId ? buildUpdated(o) : o)));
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
        role="dialog" aria-modal="true" aria-labelledby="edit-org-title"
        noValidate autoComplete="off"
        onSubmit={(e) => { e.preventDefault(); submit(); }}
        className="bg-white rounded-xl border border-gray-200/90 shadow-sm flex flex-col overflow-hidden"
        style={{ width: "90vw", maxWidth: "1024px", height: "min(92vh, 720px)" }}
      >
        {/* HEADER */}
        <div className="px-6 sm:px-8 py-5 border-b border-gray-200 flex items-center justify-between flex-shrink-0">
          <h2 id="edit-org-title" className="text-[20px] font-bold text-gray-900 tracking-tight">
            Edit organisasi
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
            Pilih organisasi yang ingin diperbarui, ubah detailnya, lalu simpan. Anda juga dapat menghapus organisasi dari daftar.
          </p>

          {list.length === 0 ? (
            <p className="text-[14px] text-gray-500 italic py-4 text-center">
              Belum ada organisasi untuk diedit.
            </p>
          ) : (
            <>
              {/* ── DAFTAR ORGANISASI ── */}
              <div className="border-b border-gray-200 pb-5">
                <h3 className="text-[14px] font-semibold text-gray-900 mb-3">
                  Organisasi Anda ({list.length})
                </h3>
                <div className="space-y-2">
                  {list.map((org, idx) => {
                    const active = org.id === selectedId;
                    return (
                      <div
                        key={org.id}
                        className={`flex items-center justify-between p-3 rounded-lg border transition-colors ${
                          active ? "border-blue-300 bg-blue-50" : "border-gray-200 bg-gray-50 hover:bg-gray-100"
                        }`}
                      >
                        {/* Klik baris → isi form */}
                        <button
                          type="button"
                          onClick={() => selectOrg(org)}
                          className="flex items-center gap-3 flex-1 min-w-0 text-left cursor-pointer"
                        >
                          <div className="w-6 h-6 rounded-full bg-[#1E3A8A] text-white text-[12px] font-semibold flex items-center justify-center flex-shrink-0">
                            {idx + 1}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-[14px] font-medium text-gray-900 truncate">
                              {active && form ? (form.name || org.name) : org.name}
                            </p>
                            <p className="text-[12px] text-gray-500 truncate">
                              {active && form ? (form.role || org.role) : org.role}
                              {(active && form ? (form.startMonth || form.startYear) : (org.startMonth || org.startYear)) && (
                                <span className="ml-1">
                                  · {active && form
                                    ? [form.startMonth, form.startYear].filter(Boolean).join(" ")
                                    : [org.startMonth, org.startYear].filter(Boolean).join(" ")}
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
                          onClick={() => removeOrg(org.id)}
                          className="ml-2 p-1.5 rounded-full text-gray-400 hover:text-red-600 hover:bg-red-50 transition cursor-pointer flex-shrink-0"
                          title="Hapus organisasi"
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
                  <h3 className="text-[14px] font-semibold text-gray-900">Detail organisasi terpilih</h3>

                  {/* Nama */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label htmlFor="edit-org-name" className="block text-[14px] font-medium text-gray-700">
                        Nama organisasi <span className="text-red-500">*</span>
                      </label>
                      {showErr("name") && <span className="text-[12px] text-red-600 font-medium">{showErr("name")}</span>}
                    </div>
                    <input
                      id="edit-org-name" ref={nameRef} type="text" autoComplete="off"
                      value={form.name}
                      onChange={(e) => patch({ name: e.target.value })}
                      onBlur={() => blur("name")}
                      placeholder="Contoh: Himpunan Mahasiswa Informatika"
                      className={inputClass("name")}
                    />
                  </div>

                  {/* Posisi */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label htmlFor="edit-org-role" className="block text-[14px] font-medium text-gray-700">
                        Posisi yang dijabat <span className="text-red-500">*</span>
                      </label>
                      {showErr("role") && <span className="text-[12px] text-red-600 font-medium">{showErr("role")}</span>}
                    </div>
                    <input
                      id="edit-org-role" type="text" autoComplete="off"
                      value={form.role}
                      onChange={(e) => patch({ role: e.target.value })}
                      onBlur={() => blur("role")}
                      placeholder="Contoh: Ketua Umum, Staff Divisi Riset"
                      className={inputClass("role")}
                    />
                  </div>

                  {/* Terkait dengan */}
                  <div className="space-y-1.5">
                    {educations.length === 0 ? (
                      <>
                        <label className="block text-[14px] font-medium text-gray-700">Terkait dengan</label>
                        <p className="text-[13px] text-gray-500 italic">Tambahkan data pendidikan terlebih dahulu.</p>
                      </>
                    ) : (
                      <SelectDropdown2
                        id="edit-org-education"
                        label="Terkait dengan"
                        value={form.relatedEducationId}
                        options={eduOptions}
                        placeholder="Silakan pilih"
                        onChange={(v) => patch({ relatedEducationId: v })}
                      />
                    )}
                  </div>

                  {/* Masih menjadi anggota */}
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
                        Masih menjadi anggota
                      </span>
                    </label>
                  </div>

                  {/* Tanggal mulai */}
                  <div className="space-y-1.5">
                    <label className="block text-[14px] font-medium text-gray-700">Tanggal mulai</label>
                    <div className="grid grid-cols-2 gap-3">
                      <SelectDropdown2 id="edit-org-start-month" value={form.startMonth} options={monthOptions} placeholder="Bulan" onChange={(v) => patch({ startMonth: v })} />
                      <SelectDropdown2 id="edit-org-start-year" value={form.startYear} options={yearOptions} placeholder="Tahun" onChange={(v) => patch({ startYear: v })} />
                    </div>
                  </div>

                  {/* Tanggal berakhir */}
                  {!form.isCurrent && (
                    <div className="space-y-1.5">
                      <label className="block text-[14px] font-medium text-gray-700">Tanggal berakhir</label>
                      <div className="grid grid-cols-2 gap-3">
                        <SelectDropdown2 id="edit-org-end-month" value={form.endMonth} options={monthOptions} placeholder="Bulan" onChange={(v) => patch({ endMonth: v })} />
                        <SelectDropdown2 id="edit-org-end-year" value={form.endYear} options={yearOptions} placeholder="Tahun" onChange={(v) => patch({ endYear: v })} />
                      </div>
                    </div>
                  )}

                  {/* Deskripsi */}
                  <div className="space-y-1.5">
                    <label htmlFor="edit-org-desc" className="block text-[14px] font-medium text-gray-700">Deskripsi</label>
                    <textarea
                      id="edit-org-desc" rows={4} maxLength={2000}
                      value={form.desc}
                      onChange={(e) => patch({ desc: e.target.value })}
                      placeholder="Ceritakan kegiatan, pencapaian, dan peran Anda di organisasi ini..."
                      style={{ resize: "none" }}
                      className="w-full rounded-md border border-gray-300 hover:border-gray-400 focus:border-[#1E3A8A] focus:ring-1 focus:ring-[#1E3A8A] bg-white px-3.5 py-2.5 text-[15px] text-gray-900 placeholder:text-gray-400 outline-none transition-all leading-relaxed"
                    />
                    <div className="flex justify-end">
                      <span className="text-[11px] text-gray-400 tabular-nums">{form.desc.length}/2000</span>
                    </div>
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
