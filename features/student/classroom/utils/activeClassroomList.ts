import { isHistoryClassroom } from "@/app/lib/classroomStatus";
import type { ActiveClassroom, ClassroomPage } from "../../dashboard/utils/activeClassrooms";

export function isPastClassroom(item: ActiveClassroom, today = new Date()) {
  if (isHistoryClassroom(item)) return true;
  if (!item.end_class) return false;
  const end = new Date(item.end_class);
  const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  return end < startOfToday;
}

export async function loadClassroomPages(getPage: (page: number) => Promise<ClassroomPage>) {
  const first = await getPage(1);
  const last = first.last_page ?? 1;
  if (!Number.isSafeInteger(last) || last < 1 || (last === 1 && first.total > first.data.length)) {
    throw new Error("Daftar kelas belum lengkap");
  }
  const rows = [...first.data];
  for (let page = 2; page <= last; page++) {
    const { data } = await getPage(page);
    rows.push(...data);
  }
  return rows;
}

export function activeClassroomRows(
  rows: ActiveClassroom[], enrolled: ActiveClassroom[], history: { id: number }[],
) {
  const excluded = new Set(history.map(item => Number(item.id)));
  const details = new Map(enrolled.map(item => [Number(item.id), item]));
  const classes = new Map<number, ActiveClassroom>();
  for (const item of rows) {
    const id = Number(item.id);
    const detail = details.get(id);
    if (classes.has(id) || excluded.has(id) || item.is_active === false ||
        detail?.is_active === false || isPastClassroom(item) || (detail && isPastClassroom(detail))) continue;

    classes.set(id, { ...detail, ...item, id, is_free: item.is_free ?? detail?.is_free });
  }
  return [...classes.values()];
}

export function searchActiveClassrooms(rows: ActiveClassroom[], query: string) {
  const term = query.trim().toLocaleLowerCase("id-ID");
  return rows.filter(item => item.name.toLocaleLowerCase("id-ID").includes(term));
}
