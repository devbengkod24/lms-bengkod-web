import type { ReactNode } from "react";

export const primary = "inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-lg bg-navy800 px-4 text-[13px] font-semibold text-white hover:bg-navy900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy700 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60";
export const outline = "inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-lg border border-lineStrong bg-white px-4 text-[13px] text-text hover:bg-navy50 focus-visible:ring-2 focus-visible:ring-navy700";
export const iconButton = "inline-grid size-8 cursor-pointer place-items-center rounded-lg border border-line bg-white text-slate-600 hover:bg-navy50 focus-visible:ring-2 focus-visible:ring-navy700 max-sm:size-11";
export const deleteButton = "inline-grid size-8 cursor-pointer place-items-center rounded-lg border border-red-200 bg-white text-red-600 hover:bg-red-50 focus-visible:ring-2 focus-visible:ring-navy700 max-sm:size-11";
export const badge = "inline-flex rounded-md border border-navy100 bg-navy50 px-2 py-0.5 text-xs font-medium text-navy800";

export function StatePanel({ children }: { children: ReactNode }) {
  return <div className="rounded-xl border border-line bg-white px-6 py-12 text-center text-sm text-muted-foreground">{children}</div>;
}
