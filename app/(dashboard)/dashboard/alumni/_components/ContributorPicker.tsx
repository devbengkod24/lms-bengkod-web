"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  type DirectoryAlumni,
  ALUMNI_DIRECTORY,
  alumniProfileHref,
  initialsOf,
  searchAlumni,
} from "./alumniDirectory";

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

function CheckIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

// Foto profil alumni dengan fallback aman
function AlumniAvatar({
  name,
  src,
  className = "w-10 h-10",
  textClass = "text-[13px]",
}: {
  name: string;
  src?: string;
  className?: string;
  textClass?: string;
}) {
  const [broken, setBroken] = useState(false);
  useEffect(() => { setBroken(false); }, [src]);

  return (
    <span
      className={`${className} rounded-full overflow-hidden flex-shrink-0 bg-blue-100 border border-blue-200 flex items-center justify-center text-[#1E3A8A] font-semibold`}
    >
      {src && !broken ? (
        <img
          src={src}
          alt={name}
          className="w-full h-full object-cover"
          onError={() => setBroken(true)}
        />
      ) : (
        <span className={textClass}>{initialsOf(name)}</span>
      )}
    </span>
  );
}

// ============================================================
// TIPE
// ============================================================
export interface ContributorValue {
  id: string;
  name: string;
  avatarUrl: string;
}

// ============================================================
// CONTRIBUTOR PICKER — multi-select dari alumni terdaftar.
// Desain chip dan dropdown sama persis dengan versi sebelumnya.
// ============================================================
export default function ContributorPicker({
  value,
  onChange,
  label = "Kontributor (opsional)",
  placeholder = "Cari alumni terdaftar, misal: Clarista...",
  id = "contributor-picker",
}: {
  value: ContributorValue[];
  onChange: (next: ContributorValue[]) => void;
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

  const selectedIds = useMemo(() => new Set(value.map((v) => v.id)), [value]);

  const results = useMemo<DirectoryAlumni[]>(() => searchAlumni(query), [query]);

  // Toggle: pilih/batal pilih seorang alumni
  const toggle = (a: DirectoryAlumni) => {
    if (selectedIds.has(a.id)) {
      onChange(value.filter((v) => v.id !== a.id));
    } else {
      onChange([...value, { id: a.id, name: a.name, avatarUrl: a.avatarUrl }]);
    }
    setQuery("");
    setActive(0);
    // Tetap buka dropdown agar user bisa pilih lebih banyak
  };

  const remove = (id: string) => onChange(value.filter((v) => v.id !== id));

  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-[14px] font-medium text-gray-700">
        {label}
      </label>

      <div ref={wrapRef} className="relative">
        <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400">
          <SearchIcon className="w-4 h-4" />
        </span>
        <input
          id={id}
          type="text"
          role="combobox"
          aria-expanded={openList}
          autoComplete="off"
          value={query}
          placeholder={
            value.length > 0
              ? `${value.length} kontributor dipilih — tambah lagi...`
              : placeholder
          }
          onFocus={() => { setOpenList(true); setActive(0); }}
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
              else setActive((a) => Math.min(a + 1, Math.max(results.length - 1, 0)));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setActive((a) => Math.max(a - 1, 0));
            } else if (e.key === "Enter") {
              if (openList && results[active]) {
                e.preventDefault();
                toggle(results[active]);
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
            className="absolute z-50 left-0 right-0 mt-1 max-h-72 overflow-y-auto rounded-md border border-gray-200 bg-white shadow-lg py-1"
          >
            {results.length === 0 ? (
              <li className="px-4 py-3 text-[14px] text-gray-400 italic">
                Alumni tidak ditemukan
              </li>
            ) : (
              results.map((a, idx) => {
                const isSelected = selectedIds.has(a.id);
                return (
                  <li
                    key={a.id}
                    role="option"
                    aria-selected={isSelected}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      toggle(a);
                    }}
                    onMouseEnter={() => setActive(idx)}
                    className={`px-3 py-2.5 flex items-center gap-3 cursor-pointer transition-colors ${
                      idx === active ? "bg-blue-50" : ""
                    }`}
                  >
                    <AlumniAvatar name={a.name} src={a.avatarUrl} className="w-10 h-10" />
                    <span className="min-w-0 flex-1">
                      <span className="block text-[14px] font-semibold text-gray-900 truncate">
                        {a.name}
                      </span>
                      <span className="block text-[12px] text-gray-500 truncate">{a.headline}</span>
                    </span>
                    {isSelected && (
                      <span className="flex-shrink-0 text-[#1E3A8A]">
                        <CheckIcon className="w-4 h-4" />
                      </span>
                    )}
                  </li>
                );
              })
            )}
          </ul>
        )}
      </div>

      {/* Chips kontributor terpilih — desain SAMA dengan chip di kartu proyek */}
      {value.length > 0 ? (
        <div className="pt-1.5 flex flex-wrap gap-2">
          {value.map((v) => (
            <span
              key={v.id}
              className="inline-flex items-center gap-3 h-12 pl-1.5 pr-2 rounded-full bg-blue-50 border border-blue-100 text-[14px] text-[#1E3A8A]"
            >
              <AlumniAvatar name={v.name} src={v.avatarUrl} className="w-9 h-9" />
              <Link
                href={alumniProfileHref(v.id)}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[#1E3A8A] hover:underline"
                title={`Buka halaman ${v.name}`}
              >
                {v.name}
              </Link>
              <button
                type="button"
                onClick={() => remove(v.id)}
                className="w-7 h-7 rounded-full flex items-center justify-center text-[#1E3A8A] hover:bg-blue-100 transition-colors cursor-pointer"
                title={`Hapus ${v.name}`}
                aria-label={`Hapus ${v.name}`}
              >
                <CloseIcon className="w-3.5 h-3.5" />
              </button>
            </span>
          ))}
        </div>
      ) : (
        <p className="text-[12px] text-gray-500">
          Pilih satu atau lebih kontributor dari alumni yang sudah terdaftar.
        </p>
      )}
    </div>
  );
}
