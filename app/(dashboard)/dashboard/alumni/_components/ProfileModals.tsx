"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";

// ============================================================
// TYPES
// ============================================================
export interface AlumniProfile {
  name: string;
  headline: string;
  batch: string;
  isVerified: boolean;
  location: string;
  university: string;
  connections: number;
  followers: number;
  linkedin: string;
  github: string;
  email: string;
  about: string;
  avatarUrl: string;
  coverImageUrl: string;
  coverGradient: string;
  firstName?: string;
  lastName?: string;
  countryCode?: string;
  city?: string;
  industry?: string;
  website?: string;
}

type Option = { value: string; label: string; custom?: boolean };

type Draft = {
  firstName: string;
  lastName: string;
  headline: string;
  countryCode: string;
  city: string;
  linkedin: string;
  github: string;
  website: string;
  email: string;
};

// ============================================================
// ICONS
// ============================================================
function SearchIcon({ className = "w-4 h-4" }: { className?: string }) {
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
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  );
}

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

function LinkedInIcon({ className = "w-2.5 h-2.5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M4.98 3.5c0 1.381-1.11 2.5-2.48 2.5s-2.48-1.119-2.48-2.5c0-1.38 1.11-2.5 2.48-2.5s2.48 1.12 2.48 2.5zm.02 4.5h-5v16h5v-16zm7.982 0h-4.968v16h4.969v-8.399c0-4.67 6.029-5.052 6.029 0v8.399h4.988v-10.131c0-7.88-8.922-7.593-11.018-3.714v-2.155z" />
    </svg>
  );
}

function GitHubIcon({ className = "w-3 h-3" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0 0 22 12.017C22 6.484 17.522 2 12 2z"
      />
    </svg>
  );
}

function GlobeIcon({ className = "w-3 h-3" }: { className?: string }) {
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
      <circle cx="12" cy="12" r="10" />
      <line x1="2" y1="12" x2="22" y2="12" />
      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
    </svg>
  );
}

function MailIcon({ className = "w-3 h-3" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
      <polyline points="22,6 12,13 2,6" />
    </svg>
  );
}

// ============================================================
// DATA NEGARA
// ============================================================
const REGION_CODES = "ID MY SG TH VN PH BN KH LA MM TL US GB AU CA DE FR NL JP KR CN IN SA AE QA TR NZ RU BR EG ZA IT ES CH SE BE".split(" ");

function buildCountries(): Option[] {
  let dn: Intl.DisplayNames | null = null;
  try {
    dn = new Intl.DisplayNames(["id"], { type: "region" });
  } catch {
    dn = null;
  }
  const list = REGION_CODES.map((code) => {
    let label = code;
    try {
      label = dn?.of(code) || code;
    } catch {
      label = code;
    }
    return { value: code, label };
  });

  list.sort((a, b) => {
    if (a.value === "ID") return -1;
    if (b.value === "ID") return 1;
    return a.label.localeCompare(b.label, "id");
  });
  return list;
}

const COUNTRIES = buildCountries();

// ============================================================
// DATA KOTA
// ============================================================
const CITIES: Record<string, string[]> = {
  ID: ["Jakarta", "Surabaya", "Bandung", "Semarang", "Kudus", "Yogyakarta", "Surakarta (Solo)", "Malang", "Medan", "Makassar", "Palembang", "Denpasar", "Tangerang", "Tangerang Selatan", "Bekasi", "Depok", "Bogor", "Balikpapan", "Samarinda", "Banjarmasin", "Pontianak", "Batam", "Pekanbaru", "Padang", "Bandar Lampung", "Manado", "Mataram"],
  MY: ["Kuala Lumpur", "George Town (Penang)", "Johor Bahru", "Petaling Jaya", "Cyberjaya", "Putrajaya"],
  SG: ["Singapore", "Central Area", "Jurong", "Tampines", "Woodlands"],
  US: ["New York, NY", "San Francisco, CA", "Seattle, WA", "Los Angeles, CA", "Austin, TX", "Chicago, IL", "Boston, MA"],
  GB: ["London", "Manchester", "Edinburgh", "Cambridge", "Oxford", "Birmingham"],
  AU: ["Sydney", "Melbourne", "Brisbane", "Perth", "Adelaide"],
  JP: ["Tokyo", "Osaka", "Kyoto", "Yokohama", "Fukuoka"],
  DE: ["Berlin", "Munich", "Frankfurt", "Hamburg", "Cologne"],
  NL: ["Amsterdam", "Rotterdam", "Den Haag", "Utrecht", "Eindhoven"],
  SA: ["Riyadh", "Jeddah", "Mecca", "Medina", "Dammam"],
  AE: ["Dubai", "Abu Dhabi", "Sharjah"],
};

// ============================================================
// HELPER FUNCTIONS
// ============================================================
function hostOf(url: string): string {
  try {
    const raw = url.trim();
    if (!raw) return "";
    const withProto = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
    return new URL(withProto).hostname.toLowerCase();
  } catch {
    return "";
  }
}

function normalizeUrl(url: string): string {
  const v = url.trim();
  if (!v) return "";
  return /^https?:\/\//i.test(v) ? v : `https://${v}`;
}

function isEmail(v: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
}

function initDraft(p: AlumniProfile): Draft {
  const parts = (p.name || "").trim().split(/\s+/);
  const derivedFirst = parts.length > 0 ? parts[0] : "";
  const derivedLast = parts.length > 1 ? parts.slice(1).join(" ") : "";

  let matchedCountry = p.countryCode || "";
  let matchedCity = p.city || "";

  if (!matchedCountry && p.location) {
    const locParts = p.location.split(",").map((s) => s.trim());
    if (locParts.length >= 2) {
      matchedCity = locParts[0];
      const found = COUNTRIES.find((c) => c.label.toLowerCase() === locParts[1].toLowerCase());
      if (found) matchedCountry = found.value;
    } else {
      matchedCity = locParts[0];
      matchedCountry = "ID";
    }
  }

  return {
    firstName: p.firstName ?? derivedFirst,
    lastName: p.lastName ?? derivedLast,
    headline: p.headline || "",
    countryCode: matchedCountry || "ID",
    city: matchedCity || "",
    linkedin: p.linkedin || "",
    github: p.github || "",
    website: p.website || "",
    email: p.email || "",
  };
}

// ============================================================
// FIELD COMPONENT
// ============================================================
function Field({
  label,
  htmlFor,
  required,
  error,
  hint,
  children,
}: {
  label: string;
  htmlFor?: string;
  required?: boolean;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <label htmlFor={htmlFor} className="block text-[14px] font-medium text-gray-700">
          {label} {required && <span className="text-red-500 font-bold">*</span>}
        </label>
        {error && <span className="text-[12px] text-red-600 font-medium">{error}</span>}
      </div>
      {children}
      {hint && !error && <p className="text-[12px] text-gray-500 leading-relaxed">{hint}</p>}
    </div>
  );
}

// ============================================================
// COMBOBOX COMPONENT
// ============================================================
function Combobox({
  id,
  label,
  value,
  options,
  placeholder,
  required,
  error,
  hint,
  disabled,
  allowCustom,
  emptyText = "Tidak ditemukan",
  onChange,
  onBlur,
}: {
  id: string;
  label: string;
  value: string;
  options: Option[];
  placeholder?: string;
  required?: boolean;
  error?: string;
  hint?: string;
  disabled?: boolean;
  allowCustom?: boolean;
  emptyText?: string;
  onChange: (val: string) => void;
  onBlur?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const listRef = useRef<HTMLUListElement | null>(null);

  const display = useMemo(() => {
    if (!value) return "";
    const match = options.find((o) => o.value === value);
    return match ? match.label : value;
  }, [value, options]);

  const items = useMemo<Option[]>(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    const filtered = options.filter(
      (o) => o.label.toLowerCase().includes(q) || o.value.toLowerCase().includes(q)
    );
    if (allowCustom && q && !filtered.some((o) => o.label.toLowerCase() === q)) {
      return [...filtered, { value: query.trim(), label: query.trim(), custom: true }];
    }
    return filtered;
  }, [query, options, allowCustom]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
        setQuery("");
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const choose = (o: Option) => {
    onChange(o.value);
    setOpen(false);
    setQuery("");
    onBlur?.();
  };

  return (
    <Field label={label} htmlFor={id} required={required} error={error} hint={hint}>
      <div ref={wrapRef} className="relative">
        <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400">
          <SearchIcon className="w-4 h-4" />
        </span>
        <input
          id={id}
          type="text"
          role="combobox"
          aria-expanded={open}
          autoComplete="off"
          disabled={disabled}
          value={open ? query : display}
          placeholder={open && display ? display : placeholder}
          onFocus={() => {
            if (disabled) return;
            setOpen(true);
            setActive(0);
          }}
          onClick={() => {
            if (!disabled) setOpen(true);
          }}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
            setActive(0);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              if (!open) setOpen(true);
              else setActive((a) => Math.min(a + 1, Math.max(items.length - 1, 0)));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setActive((a) => Math.max(a - 1, 0));
            } else if (e.key === "Enter") {
              if (open) {
                e.preventDefault();
                const o = items[active];
                if (o) choose(o);
              }
            } else if (e.key === "Escape") {
              if (open) {
                e.stopPropagation();
                setOpen(false);
                setQuery("");
              }
            }
          }}
          className={`w-full rounded-md border bg-white pl-10 pr-9 py-2.5 text-[15px] text-gray-900 placeholder:text-gray-400 outline-none transition-all ${
            error
              ? "border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500"
              : "border-gray-300 hover:border-gray-400 focus:border-[#1E3A8A] focus:ring-1 focus:ring-[#1E3A8A]"
          } ${disabled ? "bg-gray-50 text-gray-400 cursor-not-allowed" : ""}`}
        />

        {value && !open && !disabled && (
          <button
            type="button"
            onClick={() => onChange("")}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-700 transition cursor-pointer"
            title="Hapus pilihan"
          >
            <CloseIcon className="w-3.5 h-3.5" />
          </button>
        )}

        {open && !disabled && (
          <ul
            ref={listRef}
            role="listbox"
            className="absolute z-50 left-0 right-0 mt-1 max-h-60 overflow-y-auto rounded-md border border-gray-200 bg-white shadow-lg py-1"
          >
            {items.length === 0 ? (
              <li className="px-4 py-2.5 text-[14px] text-gray-400 italic">{emptyText}</li>
            ) : (
              items.map((o, i) => (
                <li
                  key={o.custom ? "__custom__" : o.value}
                  role="option"
                  aria-selected={!o.custom && o.value === value}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    choose(o);
                  }}
                  onMouseEnter={() => setActive(i)}
                  className={`px-4 py-2 text-[14px] cursor-pointer transition-colors ${
                    i === active ? "bg-blue-50 text-[#1E3A8A]" : "text-gray-800"
                  } ${!o.custom && o.value === value ? "font-semibold bg-gray-50 text-[#1E3A8A]" : ""} ${
                    o.custom ? "border-t border-gray-100 text-[#1E3A8A] font-medium" : ""
                  }`}
                >
                  {o.custom ? `Gunakan "${o.label}"` : o.label}
                </li>
              ))
            )}
          </ul>
        )}
      </div>
    </Field>
  );
}

// ============================================================
// MODAL EDIT PROFIL UTAMA
// ============================================================
export default function EditProfileModal({
  open,
  profile,
  onClose,
  onSave,
}: {
  open: boolean;
  profile: AlumniProfile;
  onClose: () => void;
  onSave: (next: AlumniProfile) => void;
}) {
  const base = useMemo(() => initDraft(profile), [profile]);
  const [draft, setDraft] = useState<Draft>(base);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitted, setSubmitted] = useState(false);
  const headlineRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (open) {
      setDraft(base);
      setTouched({});
      setSubmitted(false);
    }
  }, [open, base]);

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

  useEffect(() => {
    const el = headlineRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.max(el.scrollHeight, 72)}px`;
  }, [open, draft.headline]);

  const cityOptions = useMemo<Option[]>(
    () => (CITIES[draft.countryCode] || []).map((c) => ({ value: c, label: c })),
    [draft.countryCode]
  );

  if (!open) return null;

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) =>
    setDraft((d) => ({ ...d, [key]: value }));
  const touch = (key: string) => setTouched((t) => ({ ...t, [key]: true }));

  const urlError = (v: string, domain?: string, name?: string) => {
    if (!v.trim()) return "";
    const host = hostOf(v);
    if (!host) return "Tautan tidak valid, contoh: linkedin.com/in/nama";
    if (domain && !(host === domain || host.endsWith(`.${domain}`))) {
      return `Tautan ${name} harus berasal dari ${domain}`;
    }
    return "";
  };

  const errors: Record<string, string> = {
    firstName: draft.firstName.trim() ? "" : "Nama depan wajib diisi.",
    headline: draft.headline.trim() ? "" : "Moto profesional tidak boleh kosong.",
    countryCode: draft.countryCode ? "" : "Pilih negara atau wilayah Anda.",
    linkedin: urlError(draft.linkedin, "linkedin.com", "LinkedIn"),
    github: urlError(draft.github, "github.com", "GitHub"),
    website: urlError(draft.website),
    email: !draft.email.trim() || isEmail(draft.email) ? "" : "Format email belum sesuai.",
  };

  const hasErrors = Object.values(errors).some(Boolean);
  const showErr = (key: string) => (touched[key] || submitted ? errors[key] : "");

  const submit = () => {
    setSubmitted(true);
    if (hasErrors) return;

    const countryName = COUNTRIES.find((c) => c.value === draft.countryCode)?.label || "";
    const first = draft.firstName.trim();
    const last = draft.lastName.trim();
    const city = draft.city.trim();

    onSave({
      ...profile,
      firstName: first,
      lastName: last,
      name: `${first} ${last}`.trim(),
      headline: draft.headline.trim(),
      countryCode: draft.countryCode,
      city,
      location: [city, countryName].filter(Boolean).join(", "),
      linkedin: normalizeUrl(draft.linkedin),
      github: normalizeUrl(draft.github),
      website: normalizeUrl(draft.website),
      email: draft.email.trim(),
    });
  };

  const inputClass = (key: string, hasIcon = false) => `
    w-full rounded-md border bg-white py-2.5 text-[15px] text-gray-900 placeholder:text-gray-400 outline-none transition-all
    ${hasIcon ? "pl-11 pr-3.5" : "px-3.5"}
    ${
      showErr(key)
        ? "border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500"
        : "border-gray-300 hover:border-gray-400 focus:border-[#1E3A8A] focus:ring-1 focus:ring-[#1E3A8A]"
    }
  `;

  return (
    <div
      className="fixed inset-0 z-[80] bg-gray-900/60 backdrop-blur-[2px] flex items-center justify-center p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <form
        id="modalEditProfilForm"
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-intro-title"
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
        <div className="px-6 sm:px-8 py-5 border-b border-gray-200 flex items-center justify-between">
          <h2 id="edit-intro-title" className="text-[20px] font-bold text-gray-900 tracking-tight">
            Edit intro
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
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Nama depan" htmlFor="ep-fld-first" required error={showErr("firstName")}>
              <input
                id="ep-fld-first"
                type="text"
                autoFocus
                autoComplete="off"
                value={draft.firstName}
                onChange={(e) => set("firstName", e.target.value)}
                onBlur={() => touch("firstName")}
                placeholder="Nama depan"
                className={inputClass("firstName")}
              />
            </Field>

            <Field label="Nama belakang" htmlFor="ep-fld-last">
              <input
                id="ep-fld-last"
                type="text"
                autoComplete="off"
                value={draft.lastName}
                onChange={(e) => set("lastName", e.target.value)}
                placeholder="Nama belakang"
                className={inputClass("lastName")}
              />
            </Field>
          </div>

          <Field label="Moto profesional" htmlFor="ep-headline" required error={showErr("headline")}>
            <div className="relative">
              <textarea
                id="ep-headline"
                ref={headlineRef}
                rows={2}
                maxLength={220}
                value={draft.headline}
                onChange={(e) => set("headline", e.target.value)}
                onBlur={() => touch("headline")}
                placeholder="Contoh: Data Scientist | Machine Learning Enthusiast | Alumni UDINUS"
                className={`w-full min-h-[72px] rounded-md border bg-white px-3.5 py-2.5 text-[15px] leading-relaxed text-gray-900 placeholder:text-gray-400 outline-none transition-all resize-none overflow-hidden ${
                  showErr("headline")
                    ? "border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500"
                    : "border-gray-300 hover:border-gray-400 focus:border-[#1E3A8A] focus:ring-1 focus:ring-[#1E3A8A]"
                }`}
              />
              <div className="mt-1 flex items-center justify-between text-[12px] text-gray-500">
                <span>Tuliskan spesialisasi atau peran Anda saat ini.</span>
                <span className="font-mono text-gray-400">{draft.headline.length}/220</span>
              </div>
            </div>
          </Field>

          <Combobox
            id="ep-country"
            label="Negara/Wilayah"
            required
            value={draft.countryCode}
            options={COUNTRIES}
            placeholder="Cari negara..."
            error={showErr("countryCode")}
            onBlur={() => touch("countryCode")}
            onChange={(code) =>
              setDraft((d) => ({
                ...d,
                countryCode: code,
                city: code === d.countryCode ? d.city : "",
              }))
            }
          />

          <Combobox
            id="ep-city"
            label="City"
            value={draft.city}
            options={cityOptions}
            allowCustom
            disabled={!draft.countryCode}
            placeholder={draft.countryCode ? "Cari kota atau ketik langsung..." : "Pilih negara terlebih dahulu"}
            hint={
              draft.countryCode
                ? "Daftar disesuaikan dengan negara yang dipilih. Jika kota Anda belum ada, ketik nama kota lalu pilih."
                : undefined
            }
            onChange={(c) => set("city", c)}
          />

          <div className="border-t border-gray-200 pt-5 space-y-4">
            <div>
              <h3 className="text-[16px] font-semibold text-gray-900">Informasi kontak</h3>
              <p className="text-[13px] text-gray-500 mt-0.5">
                Tambahkan atau edit URL profil, email, dan lainnya.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="LinkedIn" htmlFor="ep-linkedin" error={showErr("linkedin")}>
                <div className="relative">
                  <div className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-[#0A66C2] text-white flex items-center justify-center flex-shrink-0">
                    <LinkedInIcon className="w-2.5 h-2.5" />
                  </div>
                  <input
                    id="ep-linkedin"
                    type="text"
                    inputMode="url"
                    autoComplete="off"
                    value={draft.linkedin}
                    onChange={(e) => set("linkedin", e.target.value)}
                    onBlur={() => touch("linkedin")}
                    placeholder="https://www.linkedin.com/in/username"
                    className={inputClass("linkedin", true)}
                  />
                </div>
              </Field>

              <Field label="GitHub" htmlFor="ep-github" error={showErr("github")}>
                <div className="relative">
                  <div className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-gray-900 text-white flex items-center justify-center flex-shrink-0">
                    <GitHubIcon className="w-3 h-3" />
                  </div>
                  <input
                    id="ep-github"
                    type="text"
                    inputMode="url"
                    autoComplete="off"
                    value={draft.github}
                    onChange={(e) => set("github", e.target.value)}
                    onBlur={() => touch("github")}
                    placeholder="https://github.com/username"
                    className={inputClass("github", true)}
                  />
                </div>
              </Field>

              <Field label="Website / Portofolio" htmlFor="ep-website" error={showErr("website")}>
                <div className="relative">
                  <div className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-gray-700 text-white flex items-center justify-center flex-shrink-0">
                    <GlobeIcon className="w-3 h-3" />
                  </div>
                  <input
                    id="ep-website"
                    type="text"
                    inputMode="url"
                    autoComplete="off"
                    value={draft.website}
                    onChange={(e) => set("website", e.target.value)}
                    onBlur={() => touch("website")}
                    placeholder="portofolioanda.com"
                    className={inputClass("website", true)}
                  />
                </div>
              </Field>

              <Field label="Email" htmlFor="ep-email" error={showErr("email")}>
                <div className="relative">
                  <div className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-[#1E3A8A] text-white flex items-center justify-center flex-shrink-0">
                    <MailIcon className="w-3 h-3" />
                  </div>
                  <input
                    id="ep-email"
                    type="email"
                    autoComplete="off"
                    value={draft.email}
                    onChange={(e) => set("email", e.target.value)}
                    onBlur={() => touch("email")}
                    placeholder="nama@alumni.dinus.ac.id"
                    className={inputClass("email", true)}
                  />
                </div>
              </Field>
            </div>
          </div>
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
            className="px-6 py-2 rounded-full bg-[#1E3A8A] hover:bg-[#1D4ED8] text-white text-[14px] font-semibold shadow-sm transition-colors cursor-pointer"
          >
            Simpan
          </button>
        </div>
      </form>
    </div>
  );
}

// ============================================================
// TYPES
// ============================================================
export interface EditAboutModalProps {
  open: boolean;
  initialAbout: string;
  onClose: () => void;
  onSave: (newAbout: string) => void;
}

// ============================================================
// MAIN COMPONENT
// ============================================================
export function EditAboutModal({
  open,
  initialAbout,
  onClose,
  onSave,
}: EditAboutModalProps) {
  const [draft, setDraft] = useState(initialAbout);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Sync draft whenever modal opens
  useEffect(() => {
    if (open) {
      setDraft(initialAbout);
      setTimeout(() => {
        textareaRef.current?.focus();
      }, 80);
    }
  }, [open, initialAbout]);

  // Auto-expand textarea height
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, [draft]);

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, onClose]);

  if (!open) return null;

  const handleSave = () => {
    onSave(draft.trim() ? draft : initialAbout);
  };

  const charCount = draft.length;
  const MAX = 2600;
  const isOver = charCount > MAX;

  return (
    <div
      id="modal-edit-about"
      className="fixed inset-0 z-[80] bg-gray-900/60 backdrop-blur-[2px] flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="bg-white rounded-xl border border-gray-200/90 shadow-sm flex flex-col overflow-hidden"
        style={{ width: "90vw", maxWidth: "1024px", height: "min(92vh, 720px)" }}
      >

        {/* ── Header ── */}
        <div className="px-6 sm:px-8 py-5 border-b border-gray-200 flex items-center justify-between">
          <h3 className="text-[20px] font-bold text-gray-900 tracking-tight">
            Tentang Saya
          </h3>
          <button
            id="btn-close-modal-edit-about"
            onClick={onClose}
            className="w-10 h-10 rounded-full flex items-center justify-center text-gray-400 hover:text-[#1E3A8A] hover:bg-blue-50 transition-colors flex-shrink-0 cursor-pointer"
            aria-label="Tutup modal"
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* ── Body ── */}
        <div className="px-6 sm:px-8 py-6 overflow-y-auto flex-1 space-y-4">

          {/* Subtitle deskriptif */}
          <p className="text-[14.5px] text-gray-500 leading-relaxed">
            Tuliskan pengalaman, keahlian, atau pencapaian yang ingin kamu tonjolkan. Bagian ini biasanya berisi ringkasan latar belakang dan tujuan profesionalmu.
          </p>

          {/* Textarea utama */}
          <div>
            <textarea
              id="input-about-text"
              ref={textareaRef}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Contoh: Saya adalah mahasiswa Teknik Informatika yang berfokus pada data science dan machine learning..."
              rows={10}
              style={{ resize: "none", overflow: "hidden", minHeight: "220px" }}
              className="w-full px-4 py-3.5 border border-gray-300 rounded-xl text-gray-900 text-[15px] leading-relaxed placeholder:text-gray-400 focus:outline-none focus:border-[#3B82F6] focus:ring-2 focus:ring-[#3B82F6]/20 transition"
            />

            {/* Character counter — pojok kanan bawah, seperti LinkedIn */}
            <div className="flex justify-end mt-1.5">
              <span
                className={`text-[13px] font-mono tabular-nums ${
                  isOver ? "text-rose-500 font-semibold" : "text-gray-400"
                }`}
              >
                {charCount.toLocaleString("id-ID")}/{MAX.toLocaleString("id-ID")}
              </span>
            </div>
          </div>
        </div>

        {/* ── Footer ── */}
        <div className="border-t border-gray-200 px-6 sm:px-8 py-3.5 bg-gray-50/50 flex items-center justify-end gap-3">
          <button
            id="btn-cancel-edit-about"
            type="button"
            className="px-5 py-2 rounded-full border border-gray-300 text-[14px] font-semibold text-gray-700 hover:bg-gray-100 hover:text-gray-900 transition-colors cursor-pointer"
            onClick={onClose}
          >
            Batal
          </button>
          <button
            id="btn-save-edit-about"
            type="button"
            disabled={isOver}
            className="px-6 py-2 rounded-full bg-[#1E3A8A] hover:bg-[#1D4ED8] text-white text-[14px] font-semibold shadow-sm transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={handleSave}
          >
            Simpan
          </button>
        </div>
      </div>
    </div>
  );
}
