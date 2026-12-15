"use client";

import type { ReactNode } from "react";
import { RiArrowLeftSLine, RiArrowRightSLine, RiSearchLine } from "@remixicon/react";
import { pageNumbers } from "../../utils/classroomList";

export const primary = "inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-navy800 px-3.5 text-[13px] font-semibold text-white hover:bg-navy900 disabled:opacity-50";
export const secondary = "inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-lineStrong bg-white px-3 text-[13px] font-medium text-text hover:bg-navy50";
export const iconButton = "inline-grid size-8 shrink-0 place-items-center rounded-lg border border-line bg-white text-navy800 hover:border-navy100 hover:bg-navy50";
export const row = [
  "grid grid-cols-2 items-center gap-3 border-t border-slate-100 p-4 hover:bg-slate-50/70 sm:table-row",
  "max-sm:[&>td:first-child]:hidden max-sm:[&>td:nth-child(2)]:col-span-full max-sm:[&>td:last-child]:col-span-full",
  "max-sm:[&>td[data-label]]:before:block max-sm:[&>td[data-label]]:before:text-xs",
  "max-sm:[&>td[data-label]]:before:text-muted-foreground max-sm:[&>td[data-label]]:before:content-[attr(data-label)]",
  "sm:[&>td]:px-3 sm:[&>td]:py-3",
].join(" ");
export const toolbar = "flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-5";

export function PanelTitle({ icon, title, children }: { icon: ReactNode; title: string; children?: ReactNode }) {
  return (
    <div className="mb-3 flex flex-wrap items-center gap-2 border-b border-slate-100 pb-2.5">
      <span className="grid size-8 place-items-center rounded-lg border border-navy100 bg-navy50 text-navy800">{icon}</span>
      <h2 className="!text-base font-bold leading-5 text-ink">{title}</h2>
      <span className="ml-auto text-xs text-muted-foreground">{children}</span>
    </div>
  );
}

export function Search({ value, change, label }: { value: string; change: (term: string) => void; label: string }) {
  return (
    <div className="relative w-full sm:w-[300px]">
      <RiSearchLine size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden />
      <input type="search" value={value} aria-label={label} onChange={e => change(e.target.value)}
        placeholder={label} className="h-9 w-full rounded-lg border border-line bg-slate-50 pl-9 pr-3 text-sm text-ink outline-none placeholder:text-slate-400 focus:border-navy700 focus:ring-2 focus:ring-navy100" />
    </div>
  );
}

export function DetailTable({ headings, children }: { headings: string[]; children: ReactNode }) {
  return (
    <div className="overflow-x-auto">
      <table className="block w-full sm:table text-left text-sm leading-5 text-text">
        <thead className="max-sm:sr-only border-y border-slate-100 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          <tr>{headings.map(title =>
            <th key={title} scope="col" className="whitespace-nowrap px-3 py-2.5 first:pl-5 last:pr-5 last:text-right">{title}</th>
          )}</tr>
        </thead>
        <tbody className="block sm:table-row-group">{children}</tbody>
      </table>
    </div>
  );
}

export function Pager({ total, page, change, label, size = 4, pages = Math.ceil(total / size) }: {
  total: number; page: number; change: (page: number) => void; label: string; size?: number; pages?: number;
}) {
  if (!total && pages <= 1) return <p className="p-6 text-center !text-sm text-muted-foreground">Tidak ada {label} untuk ditampilkan.</p>;
  const button = "grid size-8 place-items-center rounded-lg border text-[13px] disabled:opacity-40";
  return (
    <footer className={toolbar + " border-t border-line"}>
      <span className="text-sm text-muted-foreground">
        Menampilkan {(page - 1) * size + 1}–{Math.min(page * size, total)} dari {total} {label}
      </span>
      <nav aria-label={`Halaman ${label}`} className="flex flex-wrap items-center gap-1">
        <button aria-label="Sebelumnya" disabled={page <= 1} onClick={() => change(page - 1)} className={button + " border-line"}><RiArrowLeftSLine size={18} /></button>
        {pageNumbers(page, pages).map((n, i) => n === null ? <span key={`gap-${i}`}>…</span> :
          <button key={n} onClick={() => change(n)} aria-current={n === page ? "page" : undefined}
            className={button + (n === page ? " border-navy800 bg-navy800 text-white" : " border-line hover:bg-navy50")}>{n}</button>
        )}
        <button aria-label="Berikutnya" disabled={page >= pages} onClick={() => change(page + 1)} className={button + " border-line"}><RiArrowRightSLine size={18} /></button>
      </nav>
    </footer>
  );
}
