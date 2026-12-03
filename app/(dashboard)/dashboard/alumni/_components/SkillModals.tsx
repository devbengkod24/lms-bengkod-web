"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";

// ============================================================
// TIPE DATA
// ============================================================

export type SkillLinkType =
  | "education"
  | "certification"
  | "organization"
  | "project"
  | "honor";

export interface SkillLink {
  type: SkillLinkType;
  id: string;
}

export interface SkillLinkItem {
  id: string;
  label: string;
}

export interface SkillLinkGroup {
  type: SkillLinkType;
  label: string;
  items: SkillLinkItem[];
}

/**
 * Skill — satu-satunya interface yang dipakai seluruh app.
 * `links` menggantikan `projectIds` yang lama.
 * `projectIds` masih ada sebagai optional untuk backward-compat
 * saat initial data belum dimigasi.
 */
export interface Skill {
  id: string;
  name: string;
  level?: string;
  links?: SkillLink[];
  /** @deprecated gunakan links */
  projectIds?: number[];
}

/** Bentuk minimal sebuah proyek (untuk prop legacy). */
export interface ProjectRef {
  id: number;
  title: string;
}

export const SKILL_LEVELS = ["Tingkat Pemula", "Tingkat Menengah", "Tingkat Mahir"] as const;
export const DEFAULT_SKILL_LEVEL = "Tingkat Menengah";

// ============================================================
// HELPERS
// ============================================================

export function isSkillLinked(
  links: SkillLink[],
  type: SkillLinkType,
  id: string
): boolean {
  return links.some((l) => l.type === type && l.id === id);
}

/** Ambil SkillLink[] dari sebuah skill (normalise legacy projectIds). */
export function linksOfSkill(skill: Skill): SkillLink[] {
  const out: SkillLink[] = [...(skill.links ?? [])];
  for (const pid of skill.projectIds ?? []) {
    const sid = String(pid);
    if (!out.some((l) => l.type === "project" && l.id === sid)) {
      out.push({ type: "project", id: sid });
    }
  }
  return out;
}

/** Hitung total item ter-link dari semua kategori. */
export function countLinks(skill: Skill): number {
  return linksOfSkill(skill).length;
}

// ============================================================
// IKON SVG INLINE (tidak perlu library tambahan)
// ============================================================

export function FolderIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path
        opacity="0.78"
        d="M2 6.5A2.5 2.5 0 0 1 4.5 4h4.2c.6 0 1.2.24 1.6.66L11.5 6H19.5A2.5 2.5 0 0 1 22 8.5V10H2V6.5z"
      />
      <path d="M2 9.2h20v8.3a2.5 2.5 0 0 1-2.5 2.5h-15A2.5 2.5 0 0 1 2 17.5V9.2z" />
    </svg>
  );
}

export function CheckIcon({ className = "w-4 h-4" }: { className?: string }) {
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
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

export function CloseIcon({ className = "w-5 h-5" }: { className?: string }) {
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

export function SearchIcon({ className = "w-4 h-4" }: { className?: string }) {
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

// ============================================================
// STYLE CONSTANTS
// ============================================================

export const SKILL_INPUT_BASE =
  "w-full rounded-lg border bg-white px-3.5 py-2.5 text-[15px] text-gray-900 placeholder:text-gray-400 outline-none transition-all";
export const SKILL_INPUT_OK =
  "border-gray-300 hover:border-gray-400 focus:border-[#1E3A8A] focus:ring-2 focus:ring-[#1E3A8A]/20";
export const SKILL_INPUT_ERR =
  "border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-500/20";

export const BTN_OUTLINE =
  "px-5 py-2 rounded-full border border-gray-300 text-[14px] font-semibold text-gray-700 hover:bg-gray-100 hover:text-gray-900 transition-colors cursor-pointer";
export const BTN_PRIMARY =
  "px-6 py-2 rounded-full bg-[#1E3A8A] hover:bg-[#1D4ED8] text-white text-[14px] font-semibold shadow-sm transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed";
export const BTN_DANGER =
  "px-5 py-2 rounded-full border border-red-200 text-[14px] font-semibold text-red-600 hover:bg-red-50 hover:border-red-300 transition-colors cursor-pointer";

// ============================================================
// MODAL SHELL — sama persis ukurannya dengan Edit Profil
// ============================================================

export function SkillModalShell({
  open,
  title,
  description,
  onClose,
  onSubmit,
  footer,
  children,
  id,
}: {
  open: boolean;
  title: string;
  description?: string;
  onClose: () => void;
  onSubmit: () => void;
  footer: React.ReactNode;
  children: React.ReactNode;
  id?: string;
}) {
  useEffect(() => {
    if (!open) return;
    const fn = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", fn);
    return () => window.removeEventListener("keydown", fn);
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

  return (
    <div
      className="fixed inset-0 z-[80] bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <form
        id={id}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        noValidate
        autoComplete="off"
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit();
        }}
        className="bg-white rounded-xl border border-gray-200/90 shadow-sm flex flex-col overflow-hidden"
        style={{ width: "90vw", maxWidth: "1024px", height: "min(92vh, 720px)" }}
      >
        {/* HEADER */}
        <div className="px-6 sm:px-8 py-5 border-b border-gray-200 flex items-center justify-between flex-shrink-0">
          <h2 className="text-[20px] font-bold text-gray-900 tracking-tight truncate">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-full flex items-center justify-center text-gray-400 hover:text-[#1E3A8A] hover:bg-blue-50 transition-colors cursor-pointer flex-shrink-0"
            aria-label="Tutup modal"
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>

        {/* BODY */}
        <div className="flex-1 overflow-y-auto px-6 sm:px-8 py-6 space-y-5">
          {description && (
            <p className="text-[14.5px] text-gray-500 leading-relaxed">{description}</p>
          )}
          {children}
        </div>

        {/* FOOTER */}
        <div className="border-t border-gray-200 px-6 sm:px-8 py-3.5 bg-gray-50/50 flex items-center gap-3 flex-shrink-0">
          {footer}
        </div>
      </form>
    </div>
  );
}

// ============================================================
// FIELD WRAPPER
// ============================================================

export function SkillField({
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
      <div className="flex items-baseline justify-between gap-3">
        <label
          htmlFor={htmlFor}
          className="block text-[14px] font-semibold text-gray-800"
        >
          {label}
          {required && <span className="text-red-500 ml-0.5">*</span>}
        </label>
        {error && (
          <span className="text-[12px] text-red-600 font-medium shrink-0">{error}</span>
        )}
      </div>
      {children}
      {hint && !error && (
        <p className="text-[12px] text-gray-500 leading-relaxed">{hint}</p>
      )}
    </div>
  );
}

// ============================================================
// PEMILIH TINGKAT (3 tombol oval)
// ============================================================

export function LevelSelector({
  value,
  onChange,
}: {
  value: string;
  onChange: (next: string) => void;
}) {
  return (
    <div
      role="radiogroup"
      aria-label="Tingkat keahlian"
      className="grid grid-cols-3 gap-2"
    >
      {SKILL_LEVELS.map((lvl) => {
        const active = value === lvl;
        return (
          <button
            key={lvl}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(lvl)}
            className={`inline-flex items-center justify-center gap-1.5 h-11 rounded-full border text-[13px] font-semibold transition-all cursor-pointer ${
              active
                ? "bg-blue-50 border-[#1E3A8A] text-[#1E3A8A] ring-1 ring-[#1E3A8A]/30"
                : "bg-white border-gray-200 text-gray-600 hover:bg-gray-50 hover:border-gray-300"
            }`}
          >
            {active && <CheckIcon className="w-3.5 h-3.5 shrink-0" />}
            <span className="truncate">{lvl}</span>
          </button>
        );
      })}
    </div>
  );
}

// ============================================================
// CHECKLIST "TERKAIT DENGAN"
// Dikelompokkan per kategori; tiap item: [checkbox] [folder] nama.
// Kategori tanpa item tidak ditampilkan.
// ============================================================

export function SkillLinkChecklist({
  groups,
  value,
  onChange,
  idPrefix = "slc",
}: {
  groups: SkillLinkGroup[];
  value: SkillLink[];
  onChange: (next: SkillLink[]) => void;
  idPrefix?: string;
}) {
  const visibleGroups = groups.filter((g) => g.items.length > 0);

  const toggle = (type: SkillLinkType, id: string) =>
    onChange(
      isSkillLinked(value, type, id)
        ? value.filter((l) => !(l.type === type && l.id === id))
        : [...value, { type, id }]
    );

  return (
    <div className="space-y-3">
      <div>
        <p className="text-[14px] font-semibold text-gray-800">
          Beri tahu kami cara Anda memanfaatkan keahlian ini
        </p>
        <p className="text-[13px] text-gray-500 mt-0.5">
          Pilih item yang berkaitan dengan keahlian ini
        </p>
      </div>

      {visibleGroups.length === 0 ? (
        <p className="text-[13px] text-gray-400 italic py-2">
          Belum ada item profil. Tambahkan pendidikan, sertifikasi, organisasi, proyek, atau
          penghargaan terlebih dahulu.
        </p>
      ) : (
        <div className="border border-gray-200 rounded-xl overflow-hidden divide-y divide-gray-100">
          {/* scroll area */}
          <div className="max-h-[280px] overflow-y-auto divide-y divide-gray-100">
            {visibleGroups.map((group) => (
              <div key={group.type} className="bg-white">
                {/* label kategori */}
                <div className="px-4 py-2 bg-gray-50 border-b border-gray-100">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
                    {group.label}
                  </span>
                </div>
                {/* items */}
                {group.items.map((item) => {
                  const checked = isSkillLinked(value, group.type, item.id);
                  const inputId = `${idPrefix}-${group.type}-${item.id}`;
                  return (
                    <label
                      key={item.id}
                      htmlFor={inputId}
                      className={`flex items-center gap-3 px-4 py-2.5 cursor-pointer transition-colors select-none ${
                        checked ? "bg-blue-50/60" : "hover:bg-gray-50"
                      }`}
                    >
                      {/* native checkbox (hidden, controlled) */}
                      <input
                        id={inputId}
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggle(group.type, item.id)}
                        className="sr-only"
                      />
                      {/* custom checkbox */}
                      <span
                        className={`w-[18px] h-[18px] rounded border flex items-center justify-center flex-shrink-0 transition-colors ${
                          checked
                            ? "bg-[#1E3A8A] border-[#1E3A8A] text-white"
                            : "border-gray-300 bg-white"
                        }`}
                      >
                        {checked && <CheckIcon className="w-3 h-3" />}
                      </span>
                      {/* folder icon */}
                      <FolderIcon className="w-[18px] h-[18px] text-gray-500 flex-shrink-0" />
                      {/* label */}
                      <span className="text-[14px] text-gray-800 truncate">{item.label}</span>
                    </label>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      )}

      {visibleGroups.length > 0 && (
        <p className="text-[12px] text-gray-400">
          {value.length} item dipilih
        </p>
      )}
    </div>
  );
}

// ============================================================
// LEGACY: ProjectLinker — masih di-export agar import lama tidak crash
// ============================================================

export function ProjectLinker({
  projects,
  value,
  onChange,
}: {
  projects: ProjectRef[];
  value: number[];
  onChange: (next: number[]) => void;
}) {
  const toggle = (id: number) =>
    onChange(value.includes(id) ? value.filter((v) => v !== id) : [...value, id]);

  if (projects.length === 0)
    return (
      <p className="text-[13px] text-gray-400 italic">
        Belum ada proyek yang tersedia.
      </p>
    );

  return (
    <div className="space-y-2">
      {projects.map((p) => {
        const checked = value.includes(p.id);
        return (
          <label
            key={p.id}
            className={`flex items-center gap-3 px-4 py-2.5 rounded-xl border cursor-pointer transition-colors ${
              checked ? "border-blue-300 bg-blue-50" : "border-gray-200 hover:bg-gray-50"
            }`}
          >
            <input
              type="checkbox"
              checked={checked}
              onChange={() => toggle(p.id)}
              className="sr-only"
            />
            <span
              className={`w-[18px] h-[18px] rounded border flex items-center justify-center flex-shrink-0 ${
                checked ? "bg-[#1E3A8A] border-[#1E3A8A] text-white" : "border-gray-300 bg-white"
              }`}
            >
              {checked && <CheckIcon className="w-3 h-3" />}
            </span>
            <FolderIcon className="w-[18px] h-[18px] text-gray-500 flex-shrink-0" />
            <span className="text-[14px] text-gray-800 truncate">{p.title}</span>
          </label>
        );
      })}
    </div>
  );
}

// ============================================================
// DAFTAR PILIHAN KEAHLIAN
// ============================================================
export const SKILL_OPTIONS: { group: string; items: string[] }[] = [
  {
    group: "Pemrograman",
    items: ["Python", "JavaScript", "TypeScript", "Java", "C++", "PHP", "Go", "Dart", "SQL"],
  },
  {
    group: "Data & AI",
    items: [
      "Data Analysis & Visualization",
      "Machine Learning",
      "Deep Learning",
      "Natural Language Processing",
      "Computer Vision",
      "Data Wrangling",
      "Statistik",
      "Business Intelligence",
    ],
  },
  {
    group: "Web & Mobile",
    items: [
      "React",
      "Next.js",
      "Laravel",
      "Node.js",
      "Tailwind CSS",
      "REST API",
      "Flutter",
      "Android Development",
    ],
  },
  {
    group: "Database & Cloud",
    items: [
      "MySQL",
      "PostgreSQL",
      "MongoDB",
      "Docker",
      "Linux Administration",
      "Cloud Computing (AWS)",
      "Git & GitHub",
    ],
  },
  {
    group: "IoT, Jaringan & Keamanan",
    items: ["Internet of Things (IoT)", "Embedded Systems", "Jaringan Komputer", "Keamanan Siber"],
  },
  { group: "Desain", items: ["UI/UX Design", "Figma"] },
  {
    group: "Soft Skills",
    items: [
      "Kepemimpinan",
      "Manajemen Tim",
      "Komunikasi",
      "Problem Solving",
      "Berpikir Kritis",
      "Manajemen Waktu",
      "Kerja Sama Tim",
      "Public Speaking",
    ],
  },
];

// ============================================================
// SATU ENTRY SKILL (search + level + terkait dalam satu blok)
// ============================================================
interface SkillEntry {
  id: string;
  name: string;
  level: string;
  links: SkillLink[];
  query: string;
  openList: boolean;
  error: string;
}

function makeEntry(): SkillEntry {
  return {
    id: `entry-${Date.now()}-${Math.random()}`,
    name: "",
    level: DEFAULT_SKILL_LEVEL,
    links: [],
    query: "",
    openList: false,
    error: "",
  };
}

// ============================================================
// SUB-KOMPONEN: SATU BLOK SKILL ENTRY
// ============================================================
function SkillEntryBlock({
  entry,
  entryIdx,
  existingNames, // nama yang sudah ada di profil
  usedNames,     // nama yang dipakai di entry lain dalam modal ini
  linkGroups,
  showRemove,
  onChange,
  onRemove,
}: {
  entry: SkillEntry;
  entryIdx: number;
  existingNames: Set<string>;
  usedNames: Set<string>;
  linkGroups: SkillLinkGroup[];
  showRemove: boolean;
  onChange: (patch: Partial<SkillEntry>) => void;
  onRemove: () => void;
}) {
  const wrapRef = useRef<HTMLDivElement | null>(null);

  // Tutup dropdown saat klik luar
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        if (entry.openList) onChange({ openList: false, query: "" });
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [entry.openList, onChange]);

  const q = entry.query.trim().toLowerCase();

  const filteredGroups = useMemo(
    () =>
      SKILL_OPTIONS.map((g) => ({
        group: g.group,
        items: g.items.filter((it) => !q || it.toLowerCase().includes(q)),
      })).filter((g) => g.items.length > 0),
    [q]
  );

  const allItems = useMemo(() => SKILL_OPTIONS.flatMap((g) => g.items), []);
  const showCustom = q.length > 0 && !allItems.some((it) => it.toLowerCase() === q);
  const customValue = entry.query.trim();

  const options = useMemo(
    () => [
      ...filteredGroups.flatMap((g) => g.items),
      ...(showCustom ? [customValue] : []),
    ],
    [filteredGroups, showCustom, customValue]
  );

  const [activeIdx, setActiveIdx] = useState(0);

  const choose = (val: string) => {
    const name = val.trim();
    if (!name) return;
    if (existingNames.has(name.toLowerCase())) {
      onChange({ error: "Keahlian ini sudah ada di profil Anda.", openList: false, query: "" });
      return;
    }
    if (usedNames.has(name.toLowerCase())) {
      onChange({ error: "Keahlian ini sudah dipilih di atas.", openList: false, query: "" });
      return;
    }
    onChange({ name, query: "", openList: false, error: "" });
  };

  const takenFn = (item: string) =>
    existingNames.has(item.toLowerCase()) || usedNames.has(item.toLowerCase());

  return (
    <div className="rounded-xl border border-gray-200 bg-white overflow-hidden">
      {/* Header: nomor + hapus */}
      <div className="flex items-center justify-between px-4 pt-4 pb-0">
        <span className="text-[12px] font-bold text-gray-400 uppercase tracking-widest">
          Keahlian {entryIdx + 1}
        </span>
        {showRemove && (
          <button
            type="button"
            onClick={onRemove}
            className="flex items-center gap-1 text-[12px] text-gray-400 hover:text-red-500 transition-colors cursor-pointer"
          >
            <CloseIcon className="w-3.5 h-3.5" />
            Hapus
          </button>
        )}
      </div>

      <div className="px-4 pt-3 pb-5 space-y-5">
        {/* ── 1. NAMA KEAHLIAN ── */}
        <SkillField label="Nama keahlian" htmlFor={`skill-name-${entry.id}`} required error={entry.error}>
          <div ref={wrapRef} className="relative">
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400">
              <SearchIcon className="w-4 h-4" />
            </span>
            <input
              id={`skill-name-${entry.id}`}
              type="text"
              autoComplete="off"
              role="combobox"
              aria-expanded={entry.openList}
              value={entry.openList ? entry.query : entry.name}
              placeholder={
                entry.openList && entry.name ? entry.name : "Cari atau ketik nama keahlian…"
              }
              onClick={() => onChange({ openList: true })}
              onChange={(e) => {
                onChange({ query: e.target.value, openList: true, error: "" });
                setActiveIdx(0);
              }}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown") {
                  e.preventDefault();
                  if (!entry.openList) onChange({ openList: true });
                  else setActiveIdx((i) => Math.min(i + 1, Math.max(options.length - 1, 0)));
                } else if (e.key === "ArrowUp") {
                  e.preventDefault();
                  setActiveIdx((i) => Math.max(i - 1, 0));
                } else if (e.key === "Enter") {
                  e.preventDefault();
                  if (entry.openList && options[activeIdx]) choose(options[activeIdx]);
                } else if (e.key === "Escape" && entry.openList) {
                  e.stopPropagation();
                  onChange({ openList: false, query: "" });
                }
              }}
              className={`${SKILL_INPUT_BASE} pl-10 pr-9 ${
                entry.error ? SKILL_INPUT_ERR : SKILL_INPUT_OK
              }`}
            />

            {/* Tombol clear */}
            {entry.name && !entry.openList && (
              <button
                type="button"
                onClick={() => onChange({ name: "", error: "" })}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-700 transition cursor-pointer"
                aria-label="Hapus pilihan"
              >
                <CloseIcon className="w-4 h-4" />
              </button>
            )}

            {/* Dropdown */}
            {entry.openList && (
              <div className="absolute z-50 left-0 right-0 mt-1 rounded-xl border border-gray-200 bg-white shadow-xl overflow-hidden">
                <ul role="listbox" className="max-h-52 overflow-y-auto py-1">
                  {options.length === 0 ? (
                    <li className="px-4 py-3 text-[14px] text-gray-400 italic">
                      Keahlian tidak ditemukan
                    </li>
                  ) : (
                    <>
                      {filteredGroups.map((g) => (
                        <li key={g.group}>
                          <p className="px-4 pt-2 pb-1 text-[10px] font-bold uppercase tracking-widest text-gray-400 bg-gray-50/80">
                            {g.group}
                          </p>
                          <ul>
                            {g.items.map((item) => {
                              const idx = options.indexOf(item);
                              const taken = takenFn(item);
                              return (
                                <li
                                  key={item}
                                  role="option"
                                  aria-disabled={taken}
                                  onMouseDown={(e) => {
                                    e.preventDefault();
                                    if (!taken) choose(item);
                                  }}
                                  onMouseEnter={() => setActiveIdx(idx)}
                                  className={`px-4 py-2 text-[14px] flex items-center justify-between gap-2 transition-colors ${
                                    taken
                                      ? "text-gray-300 cursor-not-allowed"
                                      : idx === activeIdx
                                      ? "bg-blue-50 text-[#1E3A8A] cursor-pointer"
                                      : "text-gray-800 hover:bg-gray-50 cursor-pointer"
                                  }`}
                                >
                                  <span>{item}</span>
                                  {taken ? (
                                    <span className="text-[11px] text-gray-300 flex items-center gap-1 shrink-0">
                                      <CheckIcon className="w-3 h-3" /> Sudah ada
                                    </span>
                                  ) : idx === activeIdx ? (
                                    <span className="text-[11px] text-[#1E3A8A] shrink-0">Pilih →</span>
                                  ) : null}
                                </li>
                              );
                            })}
                          </ul>
                        </li>
                      ))}
                      {showCustom && (
                        <li
                          role="option"
                          onMouseDown={(e) => {
                            e.preventDefault();
                            choose(customValue);
                          }}
                          onMouseEnter={() => setActiveIdx(options.length - 1)}
                          className={`px-4 py-2.5 text-[14px] font-medium border-t border-gray-100 cursor-pointer text-[#1E3A8A] flex items-center gap-2 ${
                            activeIdx === options.length - 1 ? "bg-blue-50" : ""
                          }`}
                        >
                          <span className="w-4 h-4 rounded-full border-2 border-[#1E3A8A] flex items-center justify-center text-[10px] font-bold shrink-0">+</span>
                          Gunakan &quot;{customValue}&quot;
                        </li>
                      )}
                    </>
                  )}
                </ul>
              </div>
            )}
          </div>
        </SkillField>

        {/* ── 2. TINGKAT KEAHLIAN ── */}
        <SkillField label="Tingkat keahlian">
          <LevelSelector
            value={entry.level}
            onChange={(level) => onChange({ level })}
          />
        </SkillField>

        {/* ── 3. TERKAIT DENGAN ── */}
        <SkillField
          label="Terkait dengan"
          hint="Opsional — item yang dipilih akan muncul di bawah nama keahlian."
        >
          <SkillLinkChecklist
            groups={linkGroups}
            value={entry.links}
            onChange={(links) => onChange({ links })}
            idPrefix={`entry-${entry.id}`}
          />
        </SkillField>
      </div>
    </div>
  );
}

// ============================================================
// MODAL UTAMA
// ============================================================
export default function AddSkillsModal({
  open,
  skills,
  projects = [],
  linkGroups = [],
  onClose,
  onSave,
}: {
  open: boolean;
  skills: Skill[];
  projects?: ProjectRef[];
  linkGroups?: SkillLinkGroup[];
  onClose: () => void;
  onSave: (next: Skill[]) => void;
}) {
  // List of entries — mulai dengan 1 entry kosong
  const [entries, setEntries] = useState<SkillEntry[]>([makeEntry()]);

  // Reset saat modal dibuka
  useEffect(() => {
    if (open) setEntries([makeEntry()]);
  }, [open]);

  const existingNames = useMemo(
    () => new Set(skills.map((s) => s.name.trim().toLowerCase())),
    [skills]
  );

  // Nama yang dipakai di entry lain (agar tidak duplikat antar entry)
  const usedNamesOf = (excludeIdx: number): Set<string> =>
    new Set(
      entries
        .filter((_, i) => i !== excludeIdx && entries[i].name.trim())
        .map((e) => e.name.trim().toLowerCase())
    );

  const updateEntry = (idx: number, patch: Partial<SkillEntry>) =>
    setEntries((prev) => prev.map((e, i) => (i === idx ? { ...e, ...patch } : e)));

  const removeEntry = (idx: number) =>
    setEntries((prev) => prev.filter((_, i) => i !== idx));

  const addEntry = () => setEntries((prev) => [...prev, makeEntry()]);

  const allValid = entries.every((e) => e.name.trim().length > 0);

  const submit = () => {
    // Validasi semua entry
    let hasError = false;
    setEntries((prev) =>
      prev.map((e) => {
        if (!e.name.trim()) {
          hasError = true;
          return { ...e, error: "Nama keahlian wajib dipilih." };
        }
        return e;
      })
    );
    if (hasError) return;

    onSave([
      ...skills,
      ...entries.map((e, i) => ({
        id: `skill-${Date.now()}-${i}`,
        name: e.name.trim(),
        level: e.level,
        links: e.links,         
      })),
    ]);
  };

  return (
    <SkillModalShell
      id="modalAddSkillForm"
      open={open}
      title="Tambah keahlian"
      description="Cari keahlian, atur tingkat, dan pilih item terkait. Klik 'Tambah keahlian lain' untuk menambahkan lebih dari satu sekaligus."
      onClose={onClose}
      onSubmit={submit}
      footer={
        <>
          <div className="flex-1" />
          <button type="button" onClick={onClose} className={BTN_OUTLINE}>
            Batal
          </button>
          <button type="submit" className={BTN_PRIMARY}>
            {entries.length > 1
              ? `Simpan ${entries.length} keahlian`
              : "Simpan keahlian"}
          </button>
        </>
      }
    >
      {/* Daftar entry */}
      <div className="space-y-4">
        {entries.map((entry, idx) => (
          <SkillEntryBlock
            key={entry.id}
            entry={entry}
            entryIdx={idx}
            existingNames={existingNames}
            usedNames={usedNamesOf(idx)}
            linkGroups={linkGroups}
            showRemove={entries.length > 1}
            onChange={(patch) => updateEntry(idx, patch)}
            onRemove={() => removeEntry(idx)}
          />
        ))}
      </div>

      {/* Tombol tambah keahlian lain */}
      <button
        type="button"
        onClick={addEntry}
        className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl border-2 border-dashed border-gray-200 text-[14px] font-semibold text-gray-500 hover:border-[#1E3A8A]/40 hover:text-[#1E3A8A] hover:bg-blue-50/30 transition-all cursor-pointer"
      >
        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round">
          <path d="M12 5v14M5 12h14" />
        </svg>
        Tambah keahlian lain
      </button>
    </SkillModalShell>
  );
}

// ============================================================
// FORM LOKAL PER SKILL
// ============================================================
interface Form {
  name: string;
  level: string;
  links: SkillLink[];
}

const toForm = (s: Skill): Form => ({
  name: s.name,
  level: s.level || DEFAULT_SKILL_LEVEL,
  links: linksOfSkill(s),
});

// ============================================================
// MODAL EDIT KEAHLIAN
//
// Layout:
//  - Kiri/atas: daftar skill (klik untuk pilih)
//  - Kanan/bawah: form langsung tampil (nama + tingkat + terkait)
//  - Footer: [Hapus keahlian] ... [Batal] [Simpan]
// ============================================================
export function EditSkillModal({
  open,
  skills,
  projects = [],
  linkGroups = [],
  onClose,
  onSave,
  onDelete,
}: {
  open: boolean;
  skills: Skill[];
  projects?: ProjectRef[];
  linkGroups?: SkillLinkGroup[];
  onClose: () => void;
  onSave: (next: Skill[]) => void;
  onDelete?: (skillId: string) => void;
}) {
  const [list, setList] = useState<Skill[]>(skills);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [form, setForm] = useState<Form | null>(null);
  const [error, setError] = useState("");

  // Reset saat modal dibuka
  useEffect(() => {
    if (open) {
      setList(skills);
      const first = skills[0] ?? null;
      setSelectedId(first?.id ?? null);
      setForm(first ? toForm(first) : null);
      setError("");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // ── Simpan form ke list ──
  const applied = (current: Skill[]): Skill[] => {
    if (!form || !selectedId) return current;
    return current.map((s) =>
      s.id === selectedId
        ? { ...s, name: form.name.trim(), level: form.level, links: form.links }
        : s
    );
  };

  // ── Validasi ──
  const validate = (f: Form, id: string, current: Skill[]): string => {
    const n = f.name.trim();
    if (!n) return "Nama keahlian wajib diisi.";
    if (
      current.some(
        (s) => s.id !== id && s.name.trim().toLowerCase() === n.toLowerCase()
      )
    )
      return "Nama keahlian sudah dipakai.";
    return "";
  };

  // ── Pindah ke skill lain ──
  const selectSkill = (s: Skill) => {
    if (s.id === selectedId) return;
    if (form && selectedId) {
      const err = validate(form, selectedId, list);
      if (err) { setError(err); return; }
    }
    const next = applied(list);
    setList(next);
    const target = next.find((x) => x.id === s.id) ?? s;
    setSelectedId(target.id);
    setForm(toForm(target));
    setError("");
  };

  // ── Submit ──
  const submit = () => {
    if (form && selectedId) {
      const err = validate(form, selectedId, list);
      if (err) { setError(err); return; }
    }
    onSave(applied(list));
  };

  // ── Hapus skill yang dipilih ──
  const handleDelete = () => {
    if (!selectedId || !onDelete) return;
    if (!window.confirm("Hapus keahlian ini dari profil Anda?")) return;
    onDelete(selectedId);
  };

  return (
    <SkillModalShell
      id="modalEditSkillForm"
      open={open}
      title="Edit keahlian"
      description="Pilih keahlian yang ingin diperbarui. Ubah tingkat atau item terkait, lalu simpan."
      onClose={onClose}
      onSubmit={submit}
      footer={
        <>
          <div className="flex-1" />
          <button type="button" onClick={onClose} className={BTN_OUTLINE}>
            Batal
          </button>
          <button type="submit" disabled={list.length === 0} className={BTN_PRIMARY}>
            Simpan
          </button>
        </>
      }
    >
      {list.length === 0 ? (
        <p className="text-[14px] text-gray-500 italic py-4 text-center">
          Belum ada keahlian untuk diedit.
        </p>
      ) : (
        <div className="space-y-5">
          {/* ── PILIH SKILL ── */}
          <div>
            <p className="text-[13px] font-bold text-gray-400 uppercase tracking-widest mb-2.5">
              Pilih keahlian yang ingin diedit
            </p>
            <div className="space-y-1.5">
              {list.map((s, idx) => {
                const active = s.id === selectedId;
                const linkCount = countLinks(s);
                return (
                  <div
                    key={s.id}
                    className={`flex items-center justify-between p-3 rounded-lg border transition-colors ${
                      active
                        ? "border-blue-300 bg-blue-50"
                        : "border-gray-200 bg-gray-50 hover:bg-gray-100"
                    }`}
                  >
                    {/* Klik baris → isi form */}
                    <button
                      type="button"
                      onClick={() => selectSkill(s)}
                      className="flex items-center gap-3 flex-1 min-w-0 text-left cursor-pointer"
                    >
                      <span
                        className={`w-6 h-6 rounded-full text-[12px] font-semibold flex items-center justify-center flex-shrink-0 ${
                          active ? "bg-[#1E3A8A] text-white" : "bg-white border border-gray-300 text-gray-500"
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className={`block text-[14px] font-medium truncate ${active ? "text-gray-900" : "text-gray-900"}`}>
                          {active && form ? form.name || s.name : s.name}
                        </span>
                        <span className="block text-[12px] text-gray-500 truncate">
                          {active && form ? form.level : s.level || DEFAULT_SKILL_LEVEL}
                        </span>
                      </span>
                      {linkCount > 0 && (
                        <span className="flex items-center gap-1 text-[12px] text-gray-400 flex-shrink-0 mr-2">
                          <FolderIcon className="w-3.5 h-3.5" />
                          {linkCount}
                        </span>
                      )}
                      {active && (
                        <span className="flex-shrink-0 mr-1">
                          <svg className="w-4 h-4 text-[#1E3A8A]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                            <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/>
                            <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>
                          </svg>
                        </span>
                      )}
                    </button>
                    {/* Tombol hapus di tiap item — sama seperti Edit Proyek */}
                    {onDelete && (
                      <button
                        type="button"
                        onClick={() => {
                          if (!window.confirm(`Hapus keahlian "${s.name}" dari profil Anda?`)) return;
                          const next = list.filter((x) => x.id !== s.id);
                          setList(next);
                          if (selectedId === s.id) {
                            const fallback = next[0] ?? null;
                            setSelectedId(fallback?.id ?? null);
                            setForm(fallback ? toForm(fallback) : null);
                            setError("");
                          }
                          onDelete(s.id);
                        }}
                        className="ml-2 p-1.5 rounded-full text-gray-400 hover:text-red-600 hover:bg-red-50 transition cursor-pointer flex-shrink-0"
                        title="Hapus keahlian"
                      >
                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="3 6 5 6 21 6"/>
                          <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/>
                          <line x1="10" y1="11" x2="10" y2="17"/>
                          <line x1="14" y1="11" x2="14" y2="17"/>
                        </svg>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* ── FORM EDIT — langsung tampil, bukan di-collapse ── */}
          {form && (
            <div className="rounded-xl border border-gray-200 bg-white overflow-hidden">
              {/* Header form */}
              <div className="px-4 pt-4 pb-0">
                <p className="text-[12px] font-bold text-gray-400 uppercase tracking-widest">
                  Detail keahlian terpilih
                </p>
              </div>

              <div className="px-4 pt-3 pb-5 space-y-5">
                {/* Nama */}
                <SkillField label="Nama keahlian" htmlFor="edit-skill-name" required error={error}>
                  <input
                    id="edit-skill-name"
                    type="text"
                    autoComplete="off"
                    value={form.name}
                    onChange={(e) => {
                      setForm((f) => (f ? { ...f, name: e.target.value } : f));
                      if (error) setError("");
                    }}
                    placeholder="Nama keahlian"
                    className={`${SKILL_INPUT_BASE} ${error ? SKILL_INPUT_ERR : SKILL_INPUT_OK}`}
                  />
                </SkillField>

                {/* Tingkat */}
                <SkillField label="Tingkat keahlian">
                  <LevelSelector
                    value={form.level}
                    onChange={(level) => setForm((f) => (f ? { ...f, level } : f))}
                  />
                </SkillField>

                {/* Terkait dengan */}
                <SkillField
                  label="Terkait dengan"
                  hint="Item yang dipilih akan muncul di bawah nama keahlian ini."
                >
                  <SkillLinkChecklist
                    groups={linkGroups}
                    value={form.links}
                    onChange={(links) => setForm((f) => (f ? { ...f, links } : f))}
                    idPrefix={`edit-${selectedId}`}
                  />
                </SkillField>
              </div>
            </div>
          )}
        </div>
      )}
    </SkillModalShell>
  );
}

// ============================================================
// MODAL HAPUS KEAHLIAN
// Centang satu atau beberapa keahlian lalu hapus sekaligus.
// onSave menerima daftar keahlian yang TERSISA.
// ============================================================
export function DeleteSkillsModal({
  open,
  skills,
  onClose,
  onSave,
}: {
  open: boolean;
  skills: Skill[];
  onClose: () => void;
  onSave: (remaining: Skill[]) => void;
}) {
  const [selected, setSelected] = useState<string[]>([]);

  useEffect(() => {
    if (open) setSelected([]);
  }, [open]);

  const allSelected = skills.length > 0 && selected.length === skills.length;

  const toggle = (id: string) =>
    setSelected((cur) =>
      cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]
    );

  const submit = () => {
    if (selected.length === 0) return;
    onSave(skills.filter((s) => !selected.includes(s.id)));
  };

  return (
    <SkillModalShell
      id="modalDeleteSkillForm"
      open={open}
      title="Hapus keahlian"
      description="Centang keahlian yang ingin dihapus dari profil Anda. Tindakan ini tidak menghapus proyek yang terkait."
      onClose={onClose}
      onSubmit={submit}
      footer={
        <>
          <div className="flex-1" />
          <button type="button" onClick={onClose} className={BTN_OUTLINE}>
            Batal
          </button>
          <button
            type="submit"
            disabled={selected.length === 0}
            className="px-6 py-2 rounded-full bg-red-600 hover:bg-red-700 text-white text-[14px] font-semibold shadow-sm transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {selected.length > 0
              ? `Hapus ${selected.length} keahlian`
              : "Hapus"}
          </button>
        </>
      }
    >
      {skills.length === 0 ? (
        <p className="text-[14px] text-gray-500 italic py-4">
          Belum ada keahlian untuk dihapus.
        </p>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-[13px] font-semibold text-gray-500 uppercase tracking-wide">
              Keahlian Anda ({skills.length})
            </p>
            <button
              type="button"
              onClick={() =>
                setSelected(allSelected ? [] : skills.map((s) => s.id))
              }
              className="text-[13px] font-semibold text-[#1E3A8A] hover:underline cursor-pointer"
            >
              {allSelected ? "Batalkan semua" : "Pilih semua"}
            </button>
          </div>

          <ul className="space-y-1.5">
            {skills.map((s) => {
              const checked = selected.includes(s.id);
              const linkCount = countLinks(s);
              return (
                <li key={s.id}>
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={checked}
                    onClick={() => toggle(s.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl border text-left transition-colors cursor-pointer ${
                      checked
                        ? "border-red-200 bg-red-50"
                        : "border-gray-200 bg-white hover:bg-gray-50"
                    }`}
                  >
                    <span
                      className={`w-5 h-5 rounded-md border flex items-center justify-center flex-shrink-0 transition-colors ${
                        checked
                          ? "bg-red-600 border-red-600 text-white"
                          : "border-gray-300 text-transparent"
                      }`}
                    >
                      <CheckIcon className="w-3.5 h-3.5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[14px] font-semibold text-gray-900 truncate">
                        {s.name}
                      </span>
                      <span className="block text-[12px] text-gray-400 truncate">
                        {s.level || DEFAULT_SKILL_LEVEL}
                      </span>
                    </span>
                    {linkCount > 0 && (
                      <span className="flex-shrink-0 inline-flex items-center gap-1 text-[12px] text-gray-400">
                        <FolderIcon className="w-3.5 h-3.5" />
                        {linkCount}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </SkillModalShell>
  );
}

function CloseIcon2({ className = "w-5 h-5" }: { className?: string }) {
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

function SearchIcon2({ className = "w-4 h-4" }: { className?: string }) {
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

// ============================================================
// SKILL PICKER — pencarian & multi-pilih keahlian (hard & soft)
// Desain disamakan dengan combobox di AddSkillsModal.
// Dipakai untuk "Keahlian relevan" pada modal Proyek.
// ============================================================
export function SkillPicker({
  value,
  onChange,
  label = "Keahlian relevan",
  placeholder = "Cari keahlian, misal: React, Machine Learning...",
  id = "skill-picker",
}: {
  value: string[];
  onChange: (next: string[]) => void;
  label?: string;
  placeholder?: string;
  id?: string;
}) {
  const [query, setQuery] = useState("");
  const [openList, setOpenList] = useState(false);
  const [active, setActive] = useState(0);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  // Tutup dropdown saat klik di luar
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpenList(false);
        setQuery("");
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const filteredGroups = useMemo(() => {
    const q = query.trim().toLowerCase();
    const base = SKILL_OPTIONS.map((g) => ({
      group: g.group,
      items: g.items.filter((it) => !value.includes(it)),
    }));
    if (!q) return base.filter((g) => g.items.length > 0);
    return base
      .map((g) => ({ group: g.group, items: g.items.filter((it) => it.toLowerCase().includes(q)) }))
      .filter((g) => g.items.length > 0);
  }, [query, value]);

  const flatFiltered = useMemo(() => filteredGroups.flatMap((g) => g.items), [filteredGroups]);

  const choose = (name: string) => {
    if (!value.includes(name)) onChange([...value, name]);
    setQuery("");
    setOpenList(false);
    setActive(0);
  };

  const remove = (name: string) => onChange(value.filter((v) => v !== name));

  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-[14px] font-medium text-gray-700">
        {label}
      </label>

      <div ref={wrapRef} className="relative">
        <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400">
          <SearchIcon2 className="w-4 h-4" />
        </span>
        <input
          id={id}
          type="text"
          role="combobox"
          aria-expanded={openList}
          autoComplete="off"
          value={query}
          placeholder={placeholder}
          onFocus={() => {
            setOpenList(true);
            setActive(0);
          }}
          onClick={() => setOpenList(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpenList(true);
            setActive(0);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              if (!openList) setOpenList(true);
              else setActive((a) => Math.min(a + 1, Math.max(flatFiltered.length - 1, 0)));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setActive((a) => Math.max(a - 1, 0));
            } else if (e.key === "Enter") {
              if (openList && flatFiltered[active]) {
                e.preventDefault();
                choose(flatFiltered[active]);
              }
            } else if (e.key === "Escape") {
              if (openList) {
                e.stopPropagation();
                setOpenList(false);
                setQuery("");
              }
            }
          }}
          className="w-full rounded-md border border-gray-300 hover:border-gray-400 focus:border-[#1E3A8A] focus:ring-1 focus:ring-[#1E3A8A] bg-white pl-10 pr-3.5 py-2.5 text-[15px] text-gray-900 placeholder:text-gray-400 outline-none transition-all"
        />

        {openList && (
          <ul
            role="listbox"
            className="absolute z-50 left-0 right-0 mt-1 max-h-64 overflow-y-auto rounded-md border border-gray-200 bg-white shadow-lg py-1"
          >
            {filteredGroups.length === 0 ? (
              <li className="px-4 py-2.5 text-[14px] text-gray-400 italic">
                Keahlian tidak ditemukan
              </li>
            ) : (
              filteredGroups.map((g) => (
                <li key={g.group} className="pt-1">
                  <p className="px-4 pt-1.5 pb-1 text-[11px] font-bold uppercase tracking-wide text-gray-400">
                    {g.group}
                  </p>
                  <ul>
                    {g.items.map((item) => {
                      const idx = flatFiltered.indexOf(item);
                      return (
                        <li
                          key={item}
                          role="option"
                          aria-selected={false}
                          onMouseDown={(e) => {
                            e.preventDefault();
                            choose(item);
                          }}
                          onMouseEnter={() => setActive(idx)}
                          className={`px-4 py-2 text-[14px] cursor-pointer transition-colors ${
                            idx === active ? "bg-blue-50 text-[#1E3A8A]" : "text-gray-800"
                          }`}
                        >
                          {item}
                        </li>
                      );
                    })}
                  </ul>
                </li>
              ))
            )}
          </ul>
        )}
      </div>

      {/* Chip keahlian terpilih */}
      {value.length > 0 ? (
        <div className="flex flex-wrap gap-2 pt-1.5">
          {value.map((t) => (
            <span
              key={t}
              className="inline-flex items-center gap-2 h-9 pl-3.5 pr-1.5 rounded-full bg-blue-50 border border-blue-100 text-[#1E3A8A] text-[13px] font-semibold"
            >
              {t}
              <button
                type="button"
                onClick={() => remove(t)}
                className="w-6 h-6 rounded-full flex items-center justify-center text-[#1E3A8A] hover:bg-blue-100 transition-colors cursor-pointer"
                title="Hapus keahlian"
              >
                <CloseIcon2 className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
      ) : (
        <p className="text-[12px] text-gray-500">
          Pilih satu atau lebih keahlian yang relevan dengan proyek ini.
        </p>
      )}
    </div>
  );
}
