import type { SidebarClassroom } from "../../context/ClassroomContext";
import { localDay } from "./agenda";

export function calendarMonth(month: string, offset = 0) {
  const [year, number] = month.split("-").map(Number);
  const first = new Date(Date.UTC(year, number - 1 + offset, 1));
  const days = new Date(Date.UTC(year, number + offset, 0)).getUTCDate();
  return {
    first, days, prefix: first.toISOString().slice(0, 7),
    startColumn: (first.getUTCDay() + 6) % 7 + 1,
  };
}

export interface Meeting {
  classroom: SidebarClassroom;
  date: string;
  time: string;
  start: number;
  end: number;
}

const dayMs = 86_400_000;
const clock = /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/;

export function calendarMeetings(classes: SidebarClassroom[], month: string, now: number) {
  const byDay = new Map<string, Meeting[]>();
  const upcoming: Meeting[] = [];
  const today = localDay(now);
  const unique = new Map(classes.map(item => [item.id, item]));

  for (const classroom of unique.values()) {
    const { day, time_start: from, time_end: to } = classroom;
    if (!classroom.is_active || classroom.is_history || day == null || !/^[0-6]$/.test(String(day))) continue;
    if (!from || !to || !clock.test(from) || !clock.test(to) || from.slice(0, 5) >= to.slice(0, 5)) continue;
    const first = [classroom.start_class, classroom.start_date].map(d => d?.slice(0, 10) ?? "").sort().pop() ?? "";
    const last = classroom.end_class?.slice(0, 10);
    const time = [from, to].map(t => t.slice(0, 5).replace(":", ".")).join(" – ") + " WIB";

    // Iterate calendar dates in UTC, then interpret each class time in WIB.
    function* occurrences(since: string, limit: number) {
      const base = new Date(first > since ? first : since);
      if (!Number.isFinite(base.getTime())) return;
      const offset = (Number(day) - base.getUTCDay() + 7) % 7;
      for (let i = 0; i < limit; i++) {
        const date = new Date(base.getTime() + (offset + 7 * i) * dayMs).toISOString().slice(0, 10);
        if (last && date > last) break;
        const start = Date.parse(`${date}T${from}+07:00`);
        const end = Date.parse(`${date}T${to}+07:00`);
        yield { classroom, date, time, start, end };
      }
    }

    for (const meeting of occurrences(month + "-01", 5)) {
      if (!meeting.date.startsWith(month)) break;
      const rows = byDay.get(meeting.date) ?? [];
      rows.push(meeting);
      byDay.set(meeting.date, rows);
    }
    // Today's meeting may already have ended, so include one extra week.
    for (const meeting of occurrences(today, 4)) {
      if (meeting.end > now) upcoming.push(meeting);
    }
  }

  const byStart = (a: Meeting, b: Meeting) => a.start - b.start;
  for (const rows of byDay.values()) rows.sort(byStart);
  return { byDay, nearest: upcoming.sort(byStart).slice(0, 3) };
}
