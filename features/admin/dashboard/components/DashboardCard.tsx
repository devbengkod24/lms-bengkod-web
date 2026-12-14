import type { ReactNode } from "react";
import { RiArrowDownSLine, RiCalendarLine } from "@remixicon/react";
import { TAHUN_LIST } from "../utils/charts";

interface CardProps {
  title: string;
  subtitle: string;
  action: ReactNode;
  children: ReactNode;
}

export function Card({ title, subtitle, action, children }: CardProps) {
  return (
    <section className="min-w-0 rounded-xl border border-line bg-white p-4 sm:p-5">
      <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <h2 className="!text-[15px] font-semibold leading-[22px] text-ink">{title}</h2>
          <p className="mt-0.5 !text-xs leading-[18px] text-muted-foreground">{subtitle}</p>
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

export interface YearProps {
  selectedYear: number;
  setSelectedYear: (year: number) => void;
}

export function YearDropdown({ selectedYear, setSelectedYear, banner = false }: YearProps & { banner?: boolean }) {
  return (
    <label className="relative inline-flex shrink-0 items-center rounded-lg border border-line bg-white text-slate-700 transition-colors hover:border-navy700 focus-within:ring-2 focus-within:ring-navy700">
      {banner && (
        <span aria-hidden="true" className="pointer-events-none inline-flex items-center gap-2 px-3 py-2 text-xs font-medium">
          <RiCalendarLine size={16} /> Pilih Periode
        </span>
      )}
      <select
        aria-label={banner ? "Pilih periode statistik Learning Path" : "Tahun statistik Learning Path"}
        value={selectedYear}
        onChange={(event) => setSelectedYear(Number(event.target.value))}
        className={banner
          ? "absolute inset-0 h-full w-full cursor-pointer opacity-0"
          : "h-8 cursor-pointer appearance-none rounded-lg bg-transparent pl-3 pr-8 text-xs outline-none"}
      >
        {TAHUN_LIST.slice().reverse().map((year) => <option key={year} value={year}>{year}</option>)}
      </select>
      {!banner && <RiArrowDownSLine aria-hidden="true" size={16} className="pointer-events-none absolute right-2" />}
    </label>
  );
}

export const Skeleton = ({ className }: { className: string }) => (
  <div className={`rounded-xl bg-slate-200 motion-safe:animate-pulse ${className}`} />
);

export const EmptyState = ({ msg }: { msg: string }) => (
  <div role="status" className="grid min-h-52 place-items-center px-4 text-center text-sm text-muted-foreground">{msg}</div>
);
