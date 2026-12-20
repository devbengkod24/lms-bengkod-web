import type { Classroom } from "../types";
import { visibleRows } from "./detail";

export const classTabs = [
  { id: "all", label: "Semua" },
  { id: "active", label: "Aktif" },
  { id: "inactive", label: "Nonaktif" },
] as const;

export type ClassTab = typeof classTabs[number]["id"];
export const classesPerPage = 5;

export function teachingList<T extends Pick<Classroom, "name" | "is_active">>(
  classes: T[], search: string, tab: ClassTab, requested: number,
) {
  const term = search.trim().toLowerCase();
  const matches = classes.filter(item => item.name.toLowerCase().includes(term));
  const active = matches.filter(item => item.is_active);
  const counts = { all: matches.length, active: active.length, inactive: matches.length - active.length };
  const items = tab === "all" ? matches : tab === "active" ? active : matches.filter(item => !item.is_active);
  return { counts, ...visibleRows(items, requested, classesPerPage) };
}
