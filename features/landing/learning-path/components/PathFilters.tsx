import type { PathItem } from "../types";
import { categoryName, LEVELS, levelName } from "../utils/filters";

interface Props {
  paths: PathItem[];
  categories: string[];
  category: string;
  search: string;
  levels: string[];
  loading: boolean;
  onCategory: (value: string) => void;
  onSearch: (value: string) => void;
  onLevel: (value: string) => void;
}

export function PathFilters(props: Props) {
  const { paths, categories, category, search, levels, loading, onCategory, onSearch, onLevel } = props;
  return (
    <aside aria-label="Filter learning path" className="min-w-0">
      <div className="relative mb-6">
        <svg aria-hidden="true" className="pointer-events-none absolute left-3.5 top-3.5 text-slate-400" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="10.5" cy="10.5" r="7.5" /><path d="m16 16 5 5" />
        </svg>
        <input type="search" aria-label="Cari learning path" placeholder="Cari learning path..."
          value={search} onChange={(event) => onSearch(event.target.value)}
          className="h-11 w-full rounded-[10px] border border-[#DCE5F1] bg-white pl-10 pr-3 text-sm text-slate-700 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-primary1" />
      </div>
      <fieldset>
        <legend className="mb-3 px-1 text-xs font-bold uppercase text-slate-500">Kategori</legend>
        <div className="space-y-1">
          {categories.map((name) => (
            <button key={name} type="button" aria-pressed={name === category} onClick={() => onCategory(name)}
              className={`flex min-h-10 w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary1 ${name === category ? "bg-blue-50 font-semibold text-primary1" : "text-slate-700 hover:bg-slate-100"}`}>
              <span>{name}</span>
              <span className="text-xs tabular-nums">{loading ? "—" : name === "Semua" ? paths.length : paths.filter((path) => categoryName(path) === name).length}</span>
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset className="mt-4 border-t border-slate-200 pt-6">
        <legend className="sr-only">Level</legend>
        <p aria-hidden="true" className="mb-3 px-1 text-xs font-bold uppercase text-slate-500">Level</p>
        <div className="space-y-1">
          {LEVELS.map((level) => (
            <label key={level} className="flex min-h-10 cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm font-normal text-slate-700 hover:bg-slate-100">
              <input type="checkbox" checked={levels.includes(level)} onChange={() => onLevel(level)}
                className="h-[18px] w-[18px] shrink-0 rounded border-slate-300 accent-primary1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary1" />
              <span className="flex-1">{level}</span>
              <span className="text-xs tabular-nums text-slate-500">{loading ? "—" : paths.filter((path) => levelName(path.level) === level).length}</span>
            </label>
          ))}
        </div>
      </fieldset>
    </aside>
  );
}
