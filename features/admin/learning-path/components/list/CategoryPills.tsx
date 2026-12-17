"use client";

import { useRef } from "react";
import type { CategoryPill } from "../../types";

interface CategoryPillsProps {
  pills: CategoryPill[];
  activeId: number | null;
  onChange: (id: number | null) => void;
}

const ARROW_CLASS =
  "flex w-8 h-8 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white hover:bg-slate-50 hover:border-blue-300 text-slate-600 hover:text-[#1E3A8A] transition-all shadow-sm active:scale-95";

export function CategoryPills({ pills, activeId, onChange }: CategoryPillsProps) {
  const navRef = useRef<HTMLDivElement>(null);

  const scrollNav = (left: number) => navRef.current?.scrollBy({ left, behavior: "smooth" });

  if (pills.length <= 1) return null;

  return (
    <div className="flex items-center gap-2 pb-4 pt-1">
      {/* Tombol Prev (<) */}
      <button
        type="button"
        onClick={() => scrollNav(-200)}
        className={ARROW_CLASS}
        aria-label="Kategori Sebelumnya"
        title="Kategori Sebelumnya"
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polyline points="15 18 9 12 15 6" />
        </svg>
      </button>

      {/* Container Pills */}
      <div
        ref={navRef}
        className="flex-1 flex flex-nowrap gap-2.5 overflow-x-auto py-1 scroll-smooth [&::-webkit-scrollbar]:hidden [-ms-overflow-style:'none'] [scrollbar-width:none]"
      >
        {pills.map((pill) => {
          const isActive = activeId === pill.id;
          return (
            <button
              key={pill.id ?? "semua"}
              onClick={() => onChange(pill.id)}
              className={`px-4 py-1.5 rounded-full text-sm font-semibold whitespace-nowrap shrink-0 transition-all duration-200 ${
                isActive
                  ? "bg-[#1E3A8A] text-white shadow-sm border border-[#1E3A8A] hover:bg-[#162d6b]"
                  : "bg-white text-slate-700 border border-slate-200 hover:border-blue-300 hover:text-[#1E3A8A] hover:bg-blue-50/50"
              }`}
            >
              {pill.name}
            </button>
          );
        })}
      </div>

      {/* Tombol Next (>) */}
      <button
        type="button"
        onClick={() => scrollNav(200)}
        className={ARROW_CLASS}
        aria-label="Kategori Berikutnya"
        title="Kategori Berikutnya"
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polyline points="9 18 15 12 9 6" />
        </svg>
      </button>
    </div>
  );
}
