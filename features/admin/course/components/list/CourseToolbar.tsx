import Link from "next/link";
import type { ChangeEventHandler } from "react";

export function CourseToolbar({ onSearchChange }: { onSearchChange: ChangeEventHandler<HTMLInputElement> }) {
  return (
    <section className="space-y-4">
      <div className="flex flex-col sm:flex-row flex-wrap sm:items-center justify-between gap-3">
        {/* Search */}
        <div className="relative w-full sm:w-auto">
          <div className="absolute inset-y-0 left-0 flex items-center ps-3.5 pointer-events-none text-slate-400">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
              <circle cx="11" cy="11" r="8" />
              <path d="M21 21l-4.35-4.35" />
            </svg>
          </div>

          <input
            type="text"
            id="table-search"
            onChange={onSearchChange}
            className="block w-full sm:w-[240px] lg:w-[320px] py-2.5 ps-10 pe-4 border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-[#1E3A8A] text-sm bg-white shadow-sm transition-all"
            placeholder="Cari kursus..."
          />
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2.5 w-full sm:w-auto justify-between sm:justify-end">
          <Link
            href={"/dashboard/admin/template"}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 bg-amber-500 hover:bg-amber-600 text-white px-4 py-2.5 text-xs sm:text-sm font-medium rounded-xl transition-all shadow-sm"
          >
            <svg xmlns="http://www.w3.org/2000/svg" height="18px" viewBox="0 0 24 24" width="18px" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 5v14M5 12h14" />
            </svg>
            <span>Template</span>
          </Link>

          <Link
            href={"kursus/tambah"}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 bg-[#1E3A8A] hover:bg-[#162d6b] text-white px-4 py-2.5 text-xs sm:text-sm font-medium rounded-xl transition-all shadow-sm"
          >
            <svg xmlns="http://www.w3.org/2000/svg" height="18px" viewBox="0 0 24 24" width="18px" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 5v14M5 12h14" />
            </svg>
            <span>Kursus</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
