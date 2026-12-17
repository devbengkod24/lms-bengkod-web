"use client";

import type { FormEvent, ReactNode } from "react";

export function MobileCourseSearch({ searchQuery, setSearchQuery, handleSearchSubmit, closeMobileSearch, children }: {
  searchQuery: string;
  setSearchQuery: (value: string) => void;
  handleSearchSubmit: (event?: FormEvent) => void;
  closeMobileSearch: () => void;
  children: ReactNode;
}) {
  return (

          <div className="md:hidden fixed inset-0 z-[60] bg-white flex flex-col">
            {/* Bar pencarian + Batal */}
            <div className="px-4 pt-4 pb-3 border-b border-neutral-100 flex-shrink-0">
              <form onSubmit={handleSearchSubmit} className="flex items-center gap-3">
                <div className="flex-1 min-w-0 flex items-center gap-2.5 h-11 px-3.5 rounded-2xl border border-neutral-500 bg-white">
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="text-neutral-500 flex-shrink-0"
                  >
                    <circle cx="11" cy="11" r="8" />
                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                  </svg>
                  <input
                    type="text"
                    autoFocus
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari materi atau judul ..."
                    className="flex-1 min-w-0 bg-transparent text-sm text-neutral-800 placeholder-neutral-400 outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={closeMobileSearch}
                  className="text-sm font-semibold text-neutral-700 hover:text-neutral-900 flex-shrink-0 cursor-pointer"
                >
                  Batal
                </button>
              </form>
            </div>

            {/* Hasil pencarian */}
            <div className="flex-1 overflow-y-auto p-2 space-y-1 scrollbar-thin">
              {children}
            </div>
          </div>
  );
}
