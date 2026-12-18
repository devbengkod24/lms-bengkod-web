import type { ReactNode } from "react";
import Link from "next/link";
import { RiAwardLine, RiFileList3Line, RiLineChartLine } from "@remixicon/react";
import { Button } from "@/features/shared/ui";
import type { ClassroomAssignmentSummary } from "../../types";
import { withCourseClassroom } from "@/app/lib/classroom";
import { getQuizUrl } from "./gradeValues";

type Score = number | string | null | undefined;
type GradeItem = {
  id?: number; title?: string; type?: string; score?: Score; best_score?: Score;
  task_id?: number | null; status?: string; is_locked?: boolean; submitted_at?: string;
  course_id?: number; submissionable_type?: string;
};

const sectionIcons = { course: RiLineChartLine, tasks: RiFileList3Line, exams: RiAwardLine };

export function GradePanel({ title, description, icon, trailing, children }: {
  title: string; description?: string; icon: keyof typeof sectionIcons; trailing?: ReactNode; children: ReactNode;
}) {
  const PanelIcon = sectionIcons[icon];
  return (
    <section className="border-t border-line pt-5 first:border-0 first:pt-0">
      <div className="flex flex-wrap items-center justify-between mb-3 gap-2">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-navy50 text-navy800"><PanelIcon aria-hidden="true" className="size-4" /></span>
          <div><h3 className="!text-base font-semibold text-ink">{title}</h3>
            {description && <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>}</div>
        </div>
        {trailing}
      </div>
      {children}
    </section>
  );
}

export function formatGrade(score: Score, precision?: number) {
  if (score == null || score === "" || !Number.isFinite(Number(score))) return null;
  return precision == null ? String(Number(score)) : Number(score).toFixed(precision);
}

function dateLabel(value?: string, withTime = false) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  const day = date.toLocaleDateString("id-ID", { dateStyle: "medium", timeZone: "Asia/Jakarta" });
  if (!withTime) return day;
  const time = date.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Jakarta" }).replace(".", ":");
  return day + ", " + time + " WIB";
}

function GradeRow({ item, assignment, classroomId, isAssignment, isClassClosed }: {
  item: GradeItem; assignment?: ClassroomAssignmentSummary; classroomId: number; isAssignment: boolean; isClassClosed?: boolean;
}) {
  const score = formatGrade(item.best_score ?? item.score);
  const isExam = item.type === "uts" || item.type === "uas";
  const submitted = Boolean(item.task_id || item.submitted_at || assignment?.submission_id || assignment?.is_uploaded || assignment?.tasks?.is_submitted ||
    ["SUBMITTED", "PENDING_GRADING", "GRADED", "COMPLETED"].includes(assignment?.status ?? ""));
  const locked = item.is_locked || item.status === "LOCKED" || isClassClosed;
  const canStart = score === null && !locked && (isAssignment ? !submitted && Boolean(item.id) : item.status === "NOT_SUBMITTED" && Boolean(item.course_id && item.id));
  const href = isAssignment ? "/dashboard/student/classroom/" + classroomId + "/assignment/" + item.id : withCourseClassroom(getQuizUrl(item), { classroomId });
  const deadline = dateLabel(assignment?.end_time || assignment?.deadline, true);
  const submittedOn = dateLabel(item.submitted_at);
  const detail = score !== null && submittedOn ? "Dikumpulkan " + submittedOn : deadline ? "Tenggat: " + deadline : null;
  const waiting = submitted || item.status === "PENDING_GRADING";
  const status = waiting ? "Menunggu dinilai" : locked ? "Terkunci" : "Belum ada nilai";

  return (
    <li className="flex flex-wrap items-center gap-x-3 gap-y-2 px-1 py-3.5 sm:px-2">
      {isExam && (
        <span className="rounded-md bg-navy50 px-2 py-1 text-xs font-semibold text-navy800">
          {item.type?.toUpperCase()}
        </span>
      )}
      <div className="min-w-0 flex-[1_1_8rem]">
        <h4 className="text-sm font-semibold text-ink [overflow-wrap:anywhere]">{item.title || "Tugas"}</h4>
        {detail && <p className={"mt-0.5 text-xs " + (canStart ? "text-amber-800" : "text-muted-foreground")}>{detail}</p>}
      </div>
      {score !== null ? <span className="ml-auto shrink-0 text-sm font-semibold tabular-nums text-navy800">{score}</span> :
        canStart ? <Button asChild size="sm" className="ml-auto h-8 min-w-[85px] shrink-0 rounded-[7px] bg-navy800 px-3 text-xs font-semibold text-white shadow-none hover:bg-navy700">
          <Link data-student-action href={href} target={isAssignment ? undefined : "_blank"} rel={isAssignment ? undefined : "noopener noreferrer"} aria-label={"Kerjakan " + (item.title || "tugas")}>Kerjakan</Link>
        </Button> : <span className={`ml-auto rounded-md px-2.5 py-1 text-xs font-medium ${waiting ? "bg-amber-50 text-amber-800" : "bg-slate-100 text-slate-700"}`}>
          {status}
        </span>}
    </li>
  );
}

export function GradeRows({ items, assignments, classroomId, isClassClosed }: {
  items: GradeItem[]; assignments?: ClassroomAssignmentSummary[]; classroomId: number; isClassClosed?: boolean;
}) {
  if (items.length === 0) return <p className="px-4 py-3 text-xs text-muted-foreground">Belum ada penilaian di bagian ini.</p>;
  return <ul className="divide-y divide-slate-100">{items.map((item, index) => (
    <GradeRow key={item.id ?? index} item={item} classroomId={classroomId} isAssignment={assignments !== undefined} isClassClosed={isClassClosed}
      assignment={assignments?.find(({ id }) => Number(id) === Number(item.id))} />
  ))}</ul>;
}

export function ComponentBreakdown({ label, data, classroomId, isClassClosed }: {
  label: string; data?: { items?: GradeItem[] }; classroomId: number; isClassClosed?: boolean;
}) {
  if (!data) return null;
  return (
    <section>
      <h4 className="text-xs font-semibold text-navy800">{label}</h4>
      <GradeRows items={data.items ?? []} classroomId={classroomId} isClassClosed={isClassClosed} />
    </section>
  );
}
