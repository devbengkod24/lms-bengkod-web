"use client";

import React, { useEffect, useRef, useState } from "react";
import { SkillPicker } from "./SkillModals";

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

export interface CertificationItem {
  id: number;
  logoBg: string;
  logoText: string;
  logoLabel: string;
  name: string;
  issuer: string;
  date: string;
  credId: string;
  tags: string[];
  url: string;
  logoUrl?: string;
  issueMonth?: string;
  issueYear?: string;
  expireMonth?: string;
  expireYear?: string;
}

const MONTHS = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

const MONTH_ABBR: Record<string, string> = {
  Januari: "Sep",
  Februari: "Feb",
  Maret: "Mar",
  April: "Apr",
  Mei: "Mei",
  Juni: "Jun",
  Juli: "Jul",
  Agustus: "Agu",
  September: "Sep",
  Oktober: "Okt",
  November: "Nov",
  Desember: "Des",
};

const CURRENT_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: 30 }, (_, i) => CURRENT_YEAR + 10 - i);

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
  options: { value: string; label: string }[];
  placeholder: string;
  onChange: (v: string) => void;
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
            open
              ? "border-[#1E3A8A] ring-1 ring-[#1E3A8A]"
              : "border-gray-300 hover:border-gray-400"
          }`}
        >
          <span className={sel ? "text-gray-900" : "text-gray-400"}>
            {sel ? sel.label : placeholder}
          </span>
          <ChevronIcon
            className={`w-4 h-4 text-gray-400 flex-shrink-0 transition-transform ${
              open ? "rotate-180" : ""
            }`}
          />
        </button>
        {open && (
          <ul
            role="listbox"
            className="absolute z-50 left-0 right-0 mt-1 max-h-56 overflow-y-auto rounded-xl border border-gray-200 bg-white shadow-xl py-1"
          >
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
              {!value && <span className="text-[#1E3A8A] text-[12px] font-bold">✓</span>}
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
                {value === opt.value && <span className="text-[12px] font-bold">✓</span>}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

interface Draft {
  name: string;
  issuer: string;
  issueMonth: string;
  issueYear: string;
  expireMonth: string;
  expireYear: string;
  credId: string;
  url: string;
  skills: string[];
}

const EMPTY_DRAFT: Draft = {
  name: "",
  issuer: "",
  issueMonth: "",
  issueYear: "",
  expireMonth: "",
  expireYear: "",
  credId: "",
  url: "",
  skills: [],
};

export default function AddCertificationModal({
  open,
  nextId,
  onClose,
  onSave,
}: {
  open: boolean;
  nextId: number;
  onClose: () => void;
  onSave: (newItem: CertificationItem) => void;
}) {
  const [form, setForm] = useState<Draft>(EMPTY_DRAFT);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitted, setSubmitted] = useState(false);
  const nameRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      setForm(EMPTY_DRAFT);
      setTouched({});
      setSubmitted(false);
      setTimeout(() => nameRef.current?.focus(), 50);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  if (!open) return null;

  const errors: Record<string, string> = {};
  if (!form.name.trim()) errors.name = "Nama sertifikasi wajib diisi";
  if (!form.issuer.trim()) errors.issuer = "Organisasi penerbit wajib diisi";

  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => {
    setForm((f) => ({ ...f, [k]: v }));
  };

  const showErr = (k: string) => (submitted || touched[k]) && errors[k];

  const inputClass = (k: string) =>
    `w-full rounded-md border bg-white px-3.5 py-2.5 text-[15px] outline-none transition-all placeholder:text-gray-400 ${
      showErr(k)
        ? "border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500"
        : "border-gray-300 focus:border-[#1E3A8A] focus:ring-1 focus:ring-[#1E3A8A]"
    }`;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    if (Object.keys(errors).length > 0) return;

    let dateLabel = "Diterbitkan 2026";
    if (form.issueMonth && form.issueYear) {
      dateLabel = `Diterbitkan ${MONTH_ABBR[form.issueMonth] || form.issueMonth} ${form.issueYear}`;
    } else if (form.issueYear) {
      dateLabel = `Diterbitkan ${form.issueYear}`;
    }

    let normalizedUrl = form.url.trim();
    if (normalizedUrl && !/^https?:\/\//i.test(normalizedUrl)) {
      normalizedUrl = `https://${normalizedUrl}`;
    }

    const newItem: CertificationItem = {
      id: nextId,
      logoBg: "bg-[#1a1a2e]",
      logoText: "text-cyan-400",
      logoLabel: "☁",
      name: form.name.trim(),
      issuer: form.issuer.trim(),
      date: dateLabel,
      credId: form.credId.trim(),
      tags: form.skills,
      url: normalizedUrl,
      issueMonth: form.issueMonth,
      issueYear: form.issueYear,
      expireMonth: form.expireMonth,
      expireYear: form.expireYear,
      logoUrl: "",
    };

    onSave(newItem);
  };

  const monthOptions = MONTHS.map((m) => ({ value: m, label: m }));
  const yearOptions = YEARS.map((y) => ({ value: String(y), label: String(y) }));

  return (
    <div
      className="fixed inset-0 z-[80] bg-gray-900/60 backdrop-blur-[2px] flex items-center justify-center p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-cert-title"
        noValidate
        autoComplete="off"
        onSubmit={handleSubmit}
        className="bg-white rounded-xl border border-gray-200/90 shadow-sm flex flex-col overflow-hidden"
        style={{ width: "90vw", maxWidth: "1024px", height: "min(92vh, 720px)" }}
      >
        {/* HEADER */}
        <div className="px-6 sm:px-8 py-5 border-b border-gray-200 flex items-center justify-between flex-shrink-0">
          <div>
            <h2 id="add-cert-title" className="text-[20px] font-bold text-gray-900 tracking-tight">
              Tambahkan lisensi atau sertifikasi
            </h2>
            <p className="text-[13px] text-gray-400 mt-0.5">* Wajib diisi</p>
          </div>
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
          {/* NAMA */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="cert-name" className="block text-[14px] font-medium text-gray-700">
                Nama <span className="text-red-500 font-bold">*</span>
              </label>
              {showErr("name") && (
                <span className="text-[12px] text-red-600 font-medium">{showErr("name")}</span>
              )}
            </div>
            <input
              id="cert-name"
              ref={nameRef}
              type="text"
              placeholder="Mis.: Microsoft certified network associate security"
              value={form.name}
              onChange={(e) => set("name", e.target.value)}
              onBlur={() => setTouched((t) => ({ ...t, name: true }))}
              className={inputClass("name")}
            />
          </div>

          {/* ORGANISASI PENERBIT */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="cert-issuer" className="block text-[14px] font-medium text-gray-700">
                Organisasi penerbit <span className="text-red-500 font-bold">*</span>
              </label>
              {showErr("issuer") && (
                <span className="text-[12px] text-red-600 font-medium">{showErr("issuer")}</span>
              )}
            </div>
            <input
              id="cert-issuer"
              type="text"
              placeholder="Misalnya: Microsoft"
              value={form.issuer}
              onChange={(e) => set("issuer", e.target.value)}
              onBlur={() => setTouched((t) => ({ ...t, issuer: true }))}
              className={inputClass("issuer")}
            />
          </div>

          {/* TANGGAL PENERBITAN */}
          <div className="space-y-1.5">
            <label className="block text-[14px] font-medium text-gray-700">Tanggal penerbitan</label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <SelectDropdown
                id="cert-issue-month"
                value={form.issueMonth}
                options={monthOptions}
                placeholder="Bulan"
                onChange={(v) => set("issueMonth", v)}
              />
              <SelectDropdown
                id="cert-issue-year"
                value={form.issueYear}
                options={yearOptions}
                placeholder="Tahun"
                onChange={(v) => set("issueYear", v)}
              />
            </div>
          </div>

          {/* TANGGAL KEDALUWARSA */}
          <div className="space-y-1.5">
            <label className="block text-[14px] font-medium text-gray-700">Tanggal kedaluwarsa</label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <SelectDropdown
                id="cert-expire-month"
                value={form.expireMonth}
                options={monthOptions}
                placeholder="Bulan"
                onChange={(v) => set("expireMonth", v)}
              />
              <SelectDropdown
                id="cert-expire-year"
                value={form.expireYear}
                options={yearOptions}
                placeholder="Tahun"
                onChange={(v) => set("expireYear", v)}
              />
            </div>
          </div>

          {/* ID KREDENSIAL */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="cert-cred-id" className="block text-[14px] font-medium text-gray-700">
                ID Kredensial
              </label>
              <span className="text-[12px] text-gray-400 tabular-nums">
                {form.credId.length}/80
              </span>
            </div>
            <input
              id="cert-cred-id"
              type="text"
              maxLength={80}
              placeholder="Contoh: RYGYG6DS1R1G"
              value={form.credId}
              onChange={(e) => set("credId", e.target.value)}
              className={inputClass("credId")}
            />
          </div>

          {/* URL KREDENSIAL */}
          <div className="space-y-1.5">
            <label htmlFor="cert-url" className="block text-[14px] font-medium text-gray-700">
              URL Kredensial
            </label>
            <input
              id="cert-url"
              type="text"
              placeholder="https://..."
              value={form.url}
              onChange={(e) => set("url", e.target.value)}
              className={inputClass("url")}
            />
          </div>

          {/* KEAHLIAN */}
          <div className="space-y-2 pt-2 border-t border-gray-100">
            <div>
              <label className="block text-[15px] font-semibold text-gray-900">Keahlian</label>
              <p className="text-[13px] text-gray-500 mt-0.5">
                Kaitkan minimal 1 keahlian ke lisensi atau sertifikasi ini. Akan ditampilkan juga di bagian Keahlian.
              </p>
            </div>
            <SkillPicker
              id="cert-skills"
              label=""
              placeholder="Cari keahlian, misal: Linux, Docker, Python..."
              value={form.skills}
              onChange={(next) => set("skills", next)}
            />
          </div>
        </div>

        {/* FOOTER */}
        <div className="border-t border-gray-200 px-6 sm:px-8 py-4 bg-gray-50/50 flex items-center justify-end gap-3 flex-shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-full border border-gray-300 text-gray-700 font-semibold text-[14.5px] hover:bg-gray-100 transition-colors cursor-pointer"
          >
            Batal
          </button>
          <button
            type="submit"
            className="px-7 py-2.5 rounded-full bg-[#1E3A8A] hover:bg-[#1D4ED8] text-white font-semibold text-[14.5px] shadow-sm transition-colors cursor-pointer"
          >
            Simpan
          </button>
        </div>
      </form>
    </div>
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



const MONTH_ABBR2: Record<string, string> = {
  Januari: "Jan", Februari: "Feb", Maret: "Mar", April: "Apr", Mei: "Mei", Juni: "Jun",
  Juli: "Jul", Agustus: "Agu", September: "Sep", Oktober: "Okt", November: "Nov", Desember: "Des",
};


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
          id={id} type="button" onClick={() => setOpen((o) => !o)}
          className={`w-full flex items-center justify-between gap-2 rounded-md border bg-white px-3.5 py-2.5 text-[15px] outline-none transition-all cursor-pointer ${
            open ? "border-[#1E3A8A] ring-1 ring-[#1E3A8A]" : "border-gray-300 hover:border-gray-400"
          }`}
        >
          <span className={sel ? "text-gray-900" : "text-gray-400"}>{sel ? sel.label : placeholder}</span>
          <ChevronIcon className={`w-4 h-4 text-gray-400 flex-shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
        </button>
        {open && (
          <ul role="listbox" className="absolute z-50 left-0 right-0 mt-1 max-h-56 overflow-y-auto rounded-xl border border-gray-200 bg-white shadow-xl py-1">
            <li
              role="option" aria-selected={!value}
              onMouseDown={(e) => { e.preventDefault(); onChange(""); setOpen(false); }}
              className="px-4 py-2.5 text-[14px] text-gray-400 cursor-pointer hover:bg-gray-50 flex items-center justify-between"
            >
              <span>{placeholder}</span>
              {!value && <span className="text-[#1E3A8A] text-[12px] font-bold">✓</span>}
            </li>
            {options.map((opt) => (
              <li
                key={opt.value} role="option" aria-selected={value === opt.value}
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


const certToDraft = (c: CertificationItem): Draft => {
  let issueMonth = c.issueMonth || "";
  let issueYear = c.issueYear || "";
  if (!issueYear && c.date) {
    const yearMatch = c.date.match(/\b(19\d\d|20\d\d)\b/);
    if (yearMatch) issueYear = yearMatch[1];
    for (const [mName, mAbbr] of Object.entries(MONTH_ABBR2)) {
      if (c.date.includes(mAbbr) || c.date.includes(mName)) {
        issueMonth = mName;
        break;
      }
    }
  }

  return {
    name: c.name || "",
    issuer: c.issuer || "",
    issueMonth,
    issueYear,
    expireMonth: c.expireMonth || "",
    expireYear: c.expireYear || "",
    credId: c.credId || "",
    url: c.url || "",
    skills: c.tags || [],
  };
};

export function EditCertificationModal({
  open,
  certifications,
  onClose,
  onSave,
}: {
  open: boolean;
  certifications: CertificationItem[];
  onClose: () => void;
  onSave: (nextList: CertificationItem[]) => void;
}) {
  const [list, setList] = useState<CertificationItem[]>(certifications);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [form, setForm] = useState<Draft | null>(null);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitted, setSubmitted] = useState(false);
  const nameRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      setList(certifications);
      const first = certifications[0] ?? null;
      setSelectedId(first?.id ?? null);
      setForm(first ? certToDraft(first) : null);
      setTouched({});
      setSubmitted(false);
    }
  }, [open, certifications]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  if (!open) return null;

  const selectCert = (c: CertificationItem) => {
    setSelectedId(c.id);
    setForm(certToDraft(c));
    setTouched({});
    setSubmitted(false);
    setTimeout(() => nameRef.current?.focus(), 50);
  };

  const removeCert = (id: number) => {
    const next = list.filter((c) => c.id !== id);
    setList(next);
    if (selectedId === id) {
      const fallback = next[0] ?? null;
      setSelectedId(fallback?.id ?? null);
      setForm(fallback ? certToDraft(fallback) : null);
      setTouched({});
      setSubmitted(false);
    }
  };

  const errors: Record<string, string> = {};
  if (form) {
    if (!form.name.trim()) errors.name = "Nama sertifikasi wajib diisi";
    if (!form.issuer.trim()) errors.issuer = "Organisasi penerbit wajib diisi";
  }

  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => {
    if (!form) return;
    setForm({ ...form, [k]: v });
  };

  const showErr = (k: string) => (submitted || touched[k]) && errors[k];

  const inputClass = (k: string) =>
    `w-full rounded-md border bg-white px-3.5 py-2.5 text-[15px] outline-none transition-all placeholder:text-gray-400 ${
      showErr(k)
        ? "border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500"
        : "border-gray-300 focus:border-[#1E3A8A] focus:ring-1 focus:ring-[#1E3A8A]"
    }`;

  const buildUpdated = (c: CertificationItem): CertificationItem => {
    if (!form) return c;
    let dateLabel = c.date || "Diterbitkan 2026";
    if (form.issueMonth && form.issueYear) {
      dateLabel = `Diterbitkan ${MONTH_ABBR2[form.issueMonth] || form.issueMonth} ${form.issueYear}`;
    } else if (form.issueYear) {
      dateLabel = `Diterbitkan ${form.issueYear}`;
    }

    let normalizedUrl = form.url.trim();
    if (normalizedUrl && !/^https?:\/\//i.test(normalizedUrl)) {
      normalizedUrl = `https://${normalizedUrl}`;
    }

    return {
      ...c,
      name: form.name.trim(),
      issuer: form.issuer.trim(),
      date: dateLabel,
      credId: form.credId.trim(),
      tags: form.skills,
      url: normalizedUrl,
      issueMonth: form.issueMonth,
      issueYear: form.issueYear,
      expireMonth: form.expireMonth,
      expireYear: form.expireYear,
    };
  };

  const applyToList = () => {
    setSubmitted(true);
    if (!form || selectedId === null) return;
    if (errors.name || errors.issuer) return;
    setList((prev) => prev.map((c) => (c.id === selectedId ? buildUpdated(c) : c)));
    setTouched({});
    setSubmitted(false);
  };

  const submit = () => {
    setSubmitted(true);
    if (form && selectedId !== null) {
      if (errors.name || errors.issuer) return;
      onSave(list.map((c) => (c.id === selectedId ? buildUpdated(c) : c)));
    } else {
      onSave(list);
    }
  };

  const monthOptions = MONTHS.map((m) => ({ value: m, label: m }));
  const yearOptions = YEARS.map((y) => ({ value: String(y), label: String(y) }));

  return (
    <div
      className="fixed inset-0 z-[80] bg-gray-900/60 backdrop-blur-[2px] flex items-center justify-center p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-cert-title"
        noValidate
        autoComplete="off"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
        className="bg-white rounded-xl border border-gray-200/90 shadow-sm flex flex-col overflow-hidden"
        style={{ width: "90vw", maxWidth: "1024px", height: "min(92vh, 720px)" }}
      >
        {/* HEADER */}
        <div className="px-6 sm:px-8 py-5 border-b border-gray-200 flex items-center justify-between flex-shrink-0">
          <h2 id="edit-cert-title" className="text-[20px] font-bold text-gray-900 tracking-tight">
            Edit lisensi &amp; sertifikasi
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
          <p className="text-[14px] text-gray-500 leading-relaxed">
            Pilih sertifikasi yang ingin diperbarui dari daftar di bawah, ubah informasinya, lalu simpan perubahan.
          </p>

          {/* LIST SERTIFIKASI */}
          <div className="border-b border-gray-200 pb-5">
            <h3 className="text-[14px] font-semibold text-gray-900 mb-3">
              Daftar Sertifikasi ({list.length})
            </h3>
            {list.length === 0 ? (
              <p className="text-[14px] text-gray-400 italic py-3 text-center">Belum ada sertifikasi.</p>
            ) : (
              <div className="space-y-2">
                {list.map((c, idx) => {
                  const active = c.id === selectedId;
                  return (
                    <div
                      key={c.id}
                      className={`flex items-center justify-between p-3 rounded-lg border transition-colors ${
                        active
                          ? "border-blue-300 bg-blue-50/70"
                          : "border-gray-200 bg-gray-50/70 hover:bg-gray-100/70"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => selectCert(c)}
                        className="flex items-center gap-3 flex-1 min-w-0 text-left cursor-pointer"
                      >
                        <div className="w-6 h-6 rounded-full bg-[#1E3A8A] text-white text-[12px] font-semibold flex items-center justify-center flex-shrink-0">
                          {idx + 1}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-[14px] font-medium text-gray-900 truncate">{c.name}</p>
                          <p className="text-[12px] text-gray-500 truncate">
                            {c.issuer} • {c.date}
                          </p>
                        </div>
                        {active && (
                          <span className="ml-2 flex-shrink-0 text-[#1E3A8A]">
                            <PencilIcon className="w-4 h-4" />
                          </span>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => removeCert(c.id)}
                        className="ml-2 p-1.5 rounded-full text-gray-400 hover:text-red-600 hover:bg-red-50 transition cursor-pointer flex-shrink-0"
                        title="Hapus sertifikasi"
                      >
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* FORM EDIT ITEM TERPILIH */}
          {form && (
            <div className="space-y-4 pt-1">
              <div>
                <h3 className="text-[15px] font-semibold text-gray-900">Detail sertifikasi terpilih</h3>
              </div>

              {/* NAMA */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="edit-cert-name" className="block text-[14px] font-medium text-gray-700">
                    Nama <span className="text-red-500 font-bold">*</span>
                  </label>
                  {showErr("name") && (
                    <span className="text-[12px] text-red-600 font-medium">{showErr("name")}</span>
                  )}
                </div>
                <input
                  id="edit-cert-name"
                  ref={nameRef}
                  type="text"
                  placeholder="Mis.: Microsoft certified network associate security"
                  value={form.name}
                  onChange={(e) => set("name", e.target.value)}
                  onBlur={() => setTouched((t) => ({ ...t, name: true }))}
                  className={inputClass("name")}
                />
              </div>

              {/* ORGANISASI PENERBIT */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="edit-cert-issuer" className="block text-[14px] font-medium text-gray-700">
                    Organisasi penerbit <span className="text-red-500 font-bold">*</span>
                  </label>
                  {showErr("issuer") && (
                    <span className="text-[12px] text-red-600 font-medium">{showErr("issuer")}</span>
                  )}
                </div>
                <input
                  id="edit-cert-issuer"
                  type="text"
                  placeholder="Misalnya: Microsoft"
                  value={form.issuer}
                  onChange={(e) => set("issuer", e.target.value)}
                  onBlur={() => setTouched((t) => ({ ...t, issuer: true }))}
                  className={inputClass("issuer")}
                />
              </div>

              {/* TANGGAL PENERBITAN */}
              <div className="space-y-1.5">
                <label className="block text-[14px] font-medium text-gray-700">Tanggal penerbitan</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <SelectDropdown2
                    id="edit-cert-issue-month"
                    value={form.issueMonth}
                    options={monthOptions}
                    placeholder="Bulan"
                    onChange={(v) => set("issueMonth", v)}
                  />
                  <SelectDropdown2
                    id="edit-cert-issue-year"
                    value={form.issueYear}
                    options={yearOptions}
                    placeholder="Tahun"
                    onChange={(v) => set("issueYear", v)}
                  />
                </div>
              </div>

              {/* TANGGAL KEDALUWARSA */}
              <div className="space-y-1.5">
                <label className="block text-[14px] font-medium text-gray-700">Tanggal kedaluwarsa</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <SelectDropdown2
                    id="edit-cert-expire-month"
                    value={form.expireMonth}
                    options={monthOptions}
                    placeholder="Bulan"
                    onChange={(v) => set("expireMonth", v)}
                  />
                  <SelectDropdown2
                    id="edit-cert-expire-year"
                    value={form.expireYear}
                    options={yearOptions}
                    placeholder="Tahun"
                    onChange={(v) => set("expireYear", v)}
                  />
                </div>
              </div>

              {/* ID KREDENSIAL */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="edit-cert-cred-id" className="block text-[14px] font-medium text-gray-700">
                    ID Kredensial
                  </label>
                  <span className="text-[12px] text-gray-400 tabular-nums">
                    {form.credId.length}/80
                  </span>
                </div>
                <input
                  id="edit-cert-cred-id"
                  type="text"
                  maxLength={80}
                  placeholder="Contoh: RYGYG6DS1R1G"
                  value={form.credId}
                  onChange={(e) => set("credId", e.target.value)}
                  className={inputClass("credId")}
                />
              </div>

              {/* URL KREDENSIAL */}
              <div className="space-y-1.5">
                <label htmlFor="edit-cert-url" className="block text-[14px] font-medium text-gray-700">
                  URL Kredensial
                </label>
                <input
                  id="edit-cert-url"
                  type="text"
                  placeholder="https://..."
                  value={form.url}
                  onChange={(e) => set("url", e.target.value)}
                  className={inputClass("url")}
                />
              </div>

              {/* KEAHLIAN */}
              <div className="space-y-2 pt-2 border-t border-gray-100">
                <div>
                  <label className="block text-[15px] font-semibold text-gray-900">Keahlian</label>
                  <p className="text-[13px] text-gray-500 mt-0.5">
                    Kaitkan minimal 1 keahlian ke lisensi atau sertifikasi ini.
                  </p>
                </div>
                <SkillPicker
                  id="edit-cert-skills"
                  label=""
                  placeholder="Cari keahlian, misal: Linux, Docker, Python..."
                  value={form.skills}
                  onChange={(next) => set("skills", next)}
                />
              </div>
            </div>
          )}
        </div>

        {/* FOOTER */}
        <div className="border-t border-gray-200 px-6 sm:px-8 py-4 bg-gray-50/50 flex items-center justify-end gap-3 flex-shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-full border border-gray-300 text-gray-700 font-semibold text-[14.5px] hover:bg-gray-100 transition-colors cursor-pointer"
          >
            Batal
          </button>
          <button
            type="submit"
            className="px-6 py-2.5 rounded-full bg-[#1E3A8A] hover:bg-[#1D4ED8] text-white font-semibold text-[14.5px] shadow-sm transition-colors cursor-pointer"
          >
            Simpan
          </button>
        </div>
      </form>
    </div>
  );
}
