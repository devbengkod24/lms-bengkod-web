export interface AssignmentItem {
  id: number;
  source: "classroom" | "course";
  title: string;
  type: string;
  start_time?: string | null;
  end_time: string | null;
  is_open: boolean;
  is_closed: boolean;
  classroom?: { id: number; name: string } | null;
  course?: { id: number; title: string } | null;
}

type Group = { data?: AssignmentItem[]; meta?: { total: number } };
export interface AssignmentGroups {
  classroom_assignments?: Group;
  course_assignments?: Group;
}

export function assignmentItems(groups?: AssignmentGroups) {
  return [...(groups?.classroom_assignments?.data ?? []), ...(groups?.course_assignments?.data ?? [])];
}

export async function remainingAssignments(
  groups: AssignmentGroups | undefined, fetchPage: (offset: number) => Promise<{ data: AssignmentGroups }>, signal: AbortSignal,
) {
  const total = Math.max(groups?.classroom_assignments?.meta?.total ?? 0, groups?.course_assignments?.meta?.total ?? 0);
  const extra: AssignmentItem[] = [];
  for (let offset = 50; offset < total; offset += 50) {
    const response = await fetchPage(offset);
    signal.throwIfAborted();
    extra.push(...assignmentItems(response.data));
  }
  return extra;
}

const zone = "Asia/Jakarta";
const dateKey = new Intl.DateTimeFormat("sv-SE", { timeZone: zone });
const short = new Intl.DateTimeFormat("id-ID", { timeZone: zone, day: "numeric", month: "short" });
const clock = new Intl.DateTimeFormat("id-ID", { timeZone: zone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
export const localDay = (time: number) => dateKey.format(time);

export function assignmentLink(item: AssignmentItem) {
  return item.source === "classroom" && item.classroom?.id
    ? `/dashboard/student/classroom/${item.classroom.id}/assignment/${item.id}` : null;
}

export function buildAgenda(items: AssignmentItem[], now: number) {
  const today = localDay(now);
  return items.map(item => {
    const end = Date.parse(item.end_time ?? "");
    const start = Date.parse(item.start_time ?? "");
    const closed = item.is_closed || end < now;
    const upcoming = !closed && (Number.isFinite(start) ? start > now : !item.is_open);
    const date = Number.isFinite(end) ? localDay(end) : null;
    const days = date ? (Date.parse(date) - Date.parse(today)) / 86400000 : Infinity;
    const due = !date ? "Tanpa tenggat" : days === 0 ? "Hari ini" : days === 1 ? "Besok"
      : days > 1 && days <= 3 ? `${days} hari lagi` : short.format(end) + (date.slice(0, 4) === today.slice(0, 4) ? "" : " " + date.slice(0, 4));
    const time = date ? clock.format(end) + " WIB" : "";
    return {
      item, date, time, due, days, active: !closed && !upcoming,
      label: closed ? "Ditutup" : upcoming ? "Belum dibuka" : due,
      priority: closed ? 2 : upcoming ? 1 : 0,
      timestamp: Number.isFinite(end) ? end : Infinity,
    };
  }).sort((a, b) => a.priority - b.priority || a.timestamp - b.timestamp);
}

export type Agenda = ReturnType<typeof buildAgenda>;
