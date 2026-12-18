import type { ChangeEvent } from "react";
import { RiSearchLine } from "@remixicon/react";

interface Props {
  searchTerm: string;
  onSearchChange: (event: ChangeEvent<HTMLInputElement>) => void;
  total?: number;
  busy?: boolean;
}

export function PathCategoryToolbar({ searchTerm, onSearchChange, total, busy = false }: Props) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3">
      <label htmlFor="table-search" className="relative w-full sm:w-[286px]">
        <span className="sr-only">Cari kategori learning path</span>
        <RiSearchLine size={16} aria-hidden className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="search"
          id="table-search"
          value={searchTerm}
          onChange={onSearchChange}
          placeholder="Cari kategori learning path..."
          className="h-10 w-full rounded-lg border border-line bg-slate-50 pl-9 pr-3 text-sm text-ink placeholder:text-slate-400 focus:border-navy700 focus:outline-none focus:ring-2 focus:ring-navy100"
        />
      </label>
      {total !== undefined && (
        <span aria-live="polite" className="rounded-full border border-line bg-slate-50 px-3 py-1 text-xs text-text">
          {busy ? "Memuat..." : `${total} kategori`}
        </span>
      )}
    </div>
  );
}
