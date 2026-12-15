import type { Absence } from "@/features/shared/absence";

const statuses = {
  1: ["Menunggu", "border-amber-200 bg-amber-50 text-amber-700"],
  2: ["Diterima", "border-emerald-200 bg-emerald-50 text-emerald-700"],
  3: ["Ditolak", "border-red-200 bg-red-50 text-red-600"],
};

export function Status({ row }: { row: Pick<Absence, "approve_status" | "approve_status_label"> }) {
  const [label, color] = statuses[row.approve_status] ?? [row.approve_status_label, "border-line text-slate-600"];
  return (
    <span className={`inline-block rounded-full border px-2.5 py-1 text-[13px] font-semibold leading-4 ${color}`}>
      {label}
    </span>
  );
}
