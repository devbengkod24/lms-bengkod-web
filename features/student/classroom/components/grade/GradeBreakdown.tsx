import type { ReactNode } from "react";
import Link from "next/link";
import { RiAwardLine, RiFileList3Line, RiFileLine, RiLineChartLine } from "@remixicon/react";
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
    <section className="overflow-hidden rounded-xl border border-line bg-surface">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-canvas/70 px-4 py-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid size-8 shrink-0 place-items-center rounded-lg border border-navy100 bg-navy50 text-navy800"><PanelIcon aria-hidden="true" className="size-4" /></span>
          <div><h3 className="text-sm font-semibold text-ink">{title}</h3>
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
  const status = submitted || item.status === "PENDING_GRADING" ? "Menunggu dinilai" : locked ? "Terkunci" : "Belum ada nilai";

  return (
    <li className="flex items-center gap-3 px-4 py-3">
      <span className={"grid h-8 shrink-0 place-items-center rounded-lg border text-[10px] font-semibold " + (isExam ? "min-w-10" : "w-8") + (canStart && !isExam ? " border-amber-200 bg-amber-50 text-warning" : " border-navy100 bg-navy50 text-navy800")}>
        {isExam ? item.type?.toUpperCase() : <RiFileLine aria-hidden="true" className="size-4" />}
      </span>
      <div className="min-w-0 flex-1">
        <h4 className="break-words text-sm font-semibold text-ink">{item.title || "Tugas"}</h4>
        {detail && <p className={"mt-0.5 text-xs " + (canStart ? "text-warning" : "text-muted-foreground")}>{detail}</p>}
      </div>
      {score !== null ? <span className={"shrink-0 text-sm font-semibold tabular-nums " + (isExam ? "text-navy800" : "text-success")}>{score}</span> :
        canStart ? <Button asChild size="sm" className="h-[30px] min-w-[85px] shrink-0 rounded-[7px] bg-navy800 px-3 text-xs font-semibold text-white shadow-none hover:bg-navy700">
          <Link data-student-action href={href} target={isAssignment ? undefined : "_blank"} rel={isAssignment ? undefined : "noopener noreferrer"} aria-label={"Kerjakan " + (item.title || "tugas")}>Kerjakan</Link>
        </Button> : <span className="shrink-0 text-right text-xs text-muted-foreground">{status}</span>}
    </li>
  );
}

export function GradeRows({ items, assignments, classroomId, isClassClosed }: {
  items: GradeItem[]; assignments?: ClassroomAssignmentSummary[]; classroomId: number; isClassClosed?: boolean;
}) {
  if (items.length === 0) return <p className="px-4 py-3 text-xs text-muted-foreground">Belum ada penilaian di bagian ini.</p>;
  return <ul className="divide-y divide-line/70">{items.map((item, index) => (
    <GradeRow key={item.id ?? index} item={item} classroomId={classroomId} isAssignment={assignments !== undefined} isClassClosed={isClassClosed}
      assignment={assignments?.find(({ id }) => Number(id) === Number(item.id))} />
  ))}</ul>;
}

export function ComponentBreakdown({ label, data, classroomId, isClassClosed }: {
  label: string; data?: { items?: GradeItem[] }; classroomId: number; isClassClosed?: boolean;
}) {
  if (!data) return null;
  return <GradePanel title={label} icon="course"><GradeRows items={data.items ?? []} classroomId={classroomId} isClassClosed={isClassClosed} /></GradePanel>;
}
