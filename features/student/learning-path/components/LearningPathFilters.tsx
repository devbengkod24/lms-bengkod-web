import { RiSearchLine } from "@remixicon/react";
import type { LearningPathResponse, LearningStatus } from "@/app/interface/dashboard/student/LearningPath";

const statuses: { value: LearningStatus | ""; label: string }[] = [
  { value: "", label: "Semua" },
  { value: "dipelajari", label: "Sedang Dipelajari" },
  { value: "belum dipelajari", label: "Belum Dimulai" },
  { value: "selesai", label: "Selesai" },
];

export function LearningPathFilters({ categories, category, setCategory, status, setStatus, query, setQuery, categoryPaths }: {
  categories: string[];
  category: string;
  setCategory: (value: string) => void;
  status: LearningStatus | "";
  setStatus: (value: LearningStatus | "") => void;
  query: string;
  setQuery: (value: string) => void;
  categoryPaths: LearningPathResponse[];
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 px-4 sm:px-5">
      <div role="group" aria-label="Status pembelajaran" className="grid w-full grid-cols-2 gap-x-3 pt-1 sm:flex sm:flex-wrap sm:gap-x-6 sm:pt-0 xl:w-auto">
        {statuses.map(({ value, label }) => {
          const active = status === value;
          const count = value ? categoryPaths.filter(path => path.learning_status === value).length : categoryPaths.length;
          return (
            <button key={value} type="button" aria-pressed={active} onClick={() => setStatus(value)}
              className={`group relative inline-flex min-h-12 items-center justify-between gap-1.5 text-left text-[13px] leading-5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-navy700 sm:min-h-16 sm:justify-center sm:gap-2 ${active ? "font-semibold text-navy800" : "font-medium text-muted-foreground hover:text-navy800"}`}>
              <span>{label}</span>
              <span className={`inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full px-1.5 text-xs font-medium tabular-nums transition-colors ${active ? "bg-navy800 text-white" : "bg-slate-100 text-muted-foreground group-hover:bg-navy50 group-hover:text-navy800"}`}>
                {count}
              </span>
              <span aria-hidden className={`absolute inset-x-0 bottom-0 h-0.5 rounded-t-full transition-colors ${active ? "bg-navy800" : "bg-transparent group-hover:bg-navy100"}`} />
            </button>
          );
        })}
      </div>
      <div className="flex w-full min-w-0 flex-col gap-2 py-3 sm:flex-row xl:w-auto">
        <label className="relative min-w-0 flex-1">
          <RiSearchLine className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <input type="search" value={query} onChange={event => setQuery(event.target.value)}
            placeholder="Cari Learning Path…" aria-label="Cari learning path saya"
            className="h-10 w-full rounded-lg border border-line bg-surface pl-9 pr-3 text-sm text-ink focus-visible:ring-2 focus-visible:ring-navy700 xl:w-64" />
        </label>
        {categories.length > 0 && (
          <select aria-label="Kategori pembelajaran" value={category} onChange={event => setCategory(event.target.value)}
            className="h-10 min-w-0 rounded-lg border border-line bg-surface px-3 text-sm text-text focus-visible:ring-2 focus-visible:ring-navy700 sm:max-w-52">
            <option value="">Semua Kategori</option>
            {categories.map(name => <option key={name} value={name}>{name}</option>)}
          </select>
        )}
      </div>
    </div>
  );
}
