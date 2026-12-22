import { RiCalendarLine, RiCheckboxCircleLine, RiTimeLine, RiTimerLine } from "@remixicon/react";
import type { AssignmentDetailStatus, ClassroomAssignmentData } from "../../types/assignmentDetail";

const badges = {
  archived: ["Tidak Dikumpulkan", "bg-slate-100 text-slate-700"],
  open: ["Belum Dikumpulkan", "bg-amber-50 text-amber-800"],
  upcoming: ["Belum Dibuka", "bg-slate-100 text-slate-700"],
  overdue: ["Tenggat Terlewat", "bg-red-50 text-red-800"],
  submitted: ["Sudah Dikumpulkan", "bg-blue-50 text-blue-800"],
  pending: ["Menunggu Dinilai", "bg-amber-50 text-amber-800"],
  graded: ["Sudah Dinilai", "bg-emerald-50 text-emerald-800"],
};

function dateLabel(value?: string) {
  if (!value || !Number.isFinite(Date.parse(value))) return null;
  return new Date(value).toLocaleString("id-ID", {
    dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Jakarta",
  }) + " WIB";
}

interface HeaderProps {
  assignment: ClassroomAssignmentData;
  status?: AssignmentDetailStatus;
  submittedAt?: string;
  timeLeft?: string;
  score?: number | null;
  heading?: "h1" | "h2";
}

export function AssignmentDetailHeader({ assignment, status, submittedAt, timeLeft, score = null, heading: Heading = "h1" }: HeaderProps) {
  const now = Date.now();
  const upcoming = status === "open" && assignment.start_time && Date.parse(assignment.start_time) > now;
  const badge = status && badges[upcoming ? "upcoming" : status];
  const remaining = assignment.end_time ? Date.parse(assignment.end_time) - now : Infinity;
  const urgency = status === "overdue" ? "text-red-800" : remaining <= 86_400_000 ? "text-amber-800" : "text-navy800";
  const details = [
    { title: "Diberikan", icon: RiCalendarLine, value: dateLabel(assignment.start_time) },
    { title: "Tenggat", icon: RiTimeLine, value: dateLabel(assignment.end_time) },
    ...(!status ? [] : [status === "open" || status === "overdue"
      ? { title: "Sisa Waktu", icon: RiTimerLine, value: upcoming ? null : timeLeft, tone: urgency }
      : { title: "Dikumpulkan", icon: RiCheckboxCircleLine, value: dateLabel(submittedAt) }]),
  ].filter(detail => detail.value);

  return (
    <section className="rounded-2xl border border-line bg-white shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3 p-5 sm:p-6">
        <Heading className="min-w-0 flex-[1_1_20rem] !text-xl font-bold leading-7 text-ink [overflow-wrap:anywhere] sm:!text-2xl">{assignment.title}</Heading>
        {badge && <span className={`rounded-md px-2.5 py-1 text-xs font-medium ${badge[1]}`}>{badge[0]}</span>}
        {status === "graded" && (
          <div className="flex w-full items-center justify-between rounded-xl bg-navy50 px-4 py-3 text-navy800">
            <span className="text-sm font-semibold">Nilai Anda</span>
            {score !== null && Number.isFinite(score) ? (
              <strong className="text-2xl tabular-nums">{score} <span className="text-sm font-medium">/ 100</span></strong>
            ) : (
              <span className="text-sm">Belum tersedia</span>
            )}
          </div>
        )}
      </div>
      {details.length > 0 && (
        <dl className="grid gap-3 border-t border-line px-5 py-4 sm:grid-flow-col sm:auto-cols-fr sm:gap-0 sm:divide-x sm:divide-line sm:px-6">
          {details.map(({ title, value, icon: Icon, tone }) => (
            <div key={title} className="flex flex-wrap items-center justify-between gap-1 sm:block sm:px-4 sm:first:pl-0 sm:last:pr-0">
              <dt className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                <Icon aria-hidden="true" className="size-4" />{title}
              </dt>
              <dd className={`text-[13px] font-semibold tabular-nums sm:mt-1.5 sm:text-sm ${tone ?? "text-ink"}`}>{value}</dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}
