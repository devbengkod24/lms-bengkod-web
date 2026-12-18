import { RiSearchLine } from "@remixicon/react";
import type { ChangeEventHandler } from "react";

export function LearningPathSearchBar({ onChange }: { onChange: ChangeEventHandler<HTMLInputElement> }) {
  return (
    <div className="relative w-full sm:w-60">
      <label htmlFor="table-search" className="sr-only">Cari learning path</label>
      <RiSearchLine size={16} aria-hidden className="pointer-events-none absolute left-3 top-3 text-muted-foreground" />
      <input type="search" id="table-search" onChange={onChange} placeholder="Cari learning path..."
        className="h-10 w-full rounded-lg border border-line bg-slate-50 pl-9 pr-3 text-sm placeholder:text-muted-foreground focus:border-navy700 focus:outline-none focus:ring-2 focus:ring-navy100" />
    </div>
  );
}
