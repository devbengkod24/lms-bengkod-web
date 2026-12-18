import type { CATEGORY_FILTERS } from "@/features/shared/classroom";
import type { ClassroomAssignmentSummary } from "../types";

export type AssignmentFilter = (typeof CATEGORY_FILTERS)[number]["id"];

const dateTime = new Intl.DateTimeFormat("id-ID", {
  dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Jakarta",
});
const day = new Intl.DateTimeFormat("id-ID", { timeZone: "Asia/Jakarta" });

function timestamp(value?: string) {
  const time = value ? Date.parse(value) : NaN;
  return Number.isFinite(time) ? time : null;
}

function submitted(item: ClassroomAssignmentSummary) {
  return Boolean(item.is_uploaded || item.tasks?.is_submitted || item.submission_id ||
    item.status === "SUBMITTED" || item.status === "GRADED" || item.status === "PENDING_GRADING");
}

export function assignmentRow(item: ClassroomAssignmentSummary, now: number) {
  const start = timestamp(item.start_time);
  const end = timestamp(item.end_time) ?? timestamp(item.deadline);
  const done = submitted(item);
  const upcoming = start !== null && now < start;
  const overdue = end !== null && now > end;
  const state = item.status === "GRADED" ? "graded"
    : done ? "submitted"
    : upcoming ? "upcoming"
    : overdue ? "overdue"
    : "open";
  return {
    item, state,
    start: start === null ? null : dateTime.format(start) + " WIB",
    deadline: end === null ? null : dateTime.format(end) + " WIB",
    dueToday: !done && !overdue && end !== null && day.format(now) === day.format(end),
  } as const;
}

export function assignmentList(items: ClassroomAssignmentSummary[], filter: AssignmentFilter, query: string, now: number) {
  const counts = { all: items.length, task: 0, uts: 0, uas: 0 };
  const term = query.trim().toLocaleLowerCase("id-ID");
  const results = items.filter(item => {
    const type = item.type?.trim().toLowerCase();
    if (type === "task" || type === "uts" || type === "uas") counts[type]++;
    return (filter === "all" || type === filter) && item.title.toLocaleLowerCase("id-ID").includes(term);
  }).map(item => assignmentRow(item, now));
  return { counts, results };
}
