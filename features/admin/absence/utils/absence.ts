import type { Absence, AbsenceModel } from "@/features/shared/absence";

export function typeLabel(value?: string) {
  const type = value?.trim();
  return type ? type[0].toUpperCase() + type.slice(1).toLowerCase() : "—";
}

export function visibleAbsences(rows: Absence[], type: string) {
  return type ? rows.filter(row => typeLabel(row.absence_type) === type) : rows;
}

export function pageNumbers(page: number, total: number): (number | null)[] {
  if (total <= 5) return Array.from({ length: total }, (_, index) => index + 1);
  if (page <= 3) return [1, 2, 3, 4, null, total];
  if (page >= total - 2) return [1, null, total - 3, total - 2, total - 1, total];
  return [1, null, page - 1, page, page + 1, null, total];
}

export function pageOffset(info: AbsenceModel["pageInfo"]) {
  return ((info?.current_page ?? 1) - 1) * (info?.per_page ?? 0);
}
