import Link from "next/link";
import { RiArrowRightLine } from "@remixicon/react";
import type { GradingContext, ModuleStudent } from "../../types/moduleGrading";
import { gradingHref, submissionTimestamp } from "../../utils/moduleGrading";
import { row } from "../detail/DetailControls";

const statuses = {
  missing: ["Belum Mengumpulkan", "bg-slate-100 text-slate-600"],
  SUBMITTED: ["Terkumpul", "bg-[#EFF4FF] text-navy800"],
  PENDING_GRADING: ["Perlu Dinilai", "bg-orange-50 text-orange-800"],
  GRADED: ["Sudah Dinilai", "bg-emerald-50 text-emerald-800"],
};
const date = new Intl.DateTimeFormat("id-ID", {
  day: "2-digit", month: "short", year: "numeric", timeZone: "Asia/Jakarta",
});
const time = new Intl.DateTimeFormat("id-ID", {
  hour: "2-digit", minute: "2-digit", timeZone: "Asia/Jakarta",
});

interface Props {
  student: ModuleStudent;
  number: number;
  context: GradingContext;
}

export function AssistantGradingRow({ student, number, context }: Props) {
  return <AssistantStudentRow student={student} number={number}
    timestamp={submissionTimestamp(context.type, student)} href={gradingHref(context, student)} />;
}

interface StudentRowProps {
  student: Pick<ModuleStudent, "student_name" | "is_cross_classroom" | "classroom_name" | "total_score"> & {
    status: string | null;
  };
  number: number;
  timestamp?: string | null;
  href?: string | null;
  onView?: () => void;
}

export function AssistantStudentRow({ student, number, timestamp, href, onView }: StudentRowProps) {
  const { status, total_score: score } = student;
  const [label, tone] = statuses[status as keyof typeof statuses] ?? statuses.missing;
  const actionClass = "inline-flex h-9 whitespace-nowrap items-center justify-center gap-2 rounded-lg border border-navy100 bg-navy50 px-3 text-[13px] font-semibold text-navy800 hover:bg-navy100 max-sm:w-full";
  const actionLabel = "Lihat Jawaban " + student.student_name;
  const action = <>Lihat Jawaban <RiArrowRightLine size={16} aria-hidden /></>;
  const instant = Date.parse(timestamp || "");
  return (
    <tr className={row + " tabular-nums max-sm:first:border-t-0 sm:[&>td]:!py-4"}>
      <td className="!pl-5 text-muted-foreground">{number}</td>
      <td className="min-w-0 font-semibold text-ink [overflow-wrap:anywhere] sm:min-w-40">
        {student.student_name}
        {student.is_cross_classroom && (
          <span className="mt-1 block text-xs font-medium text-amber-800">
            Pernah dikumpulkan di kelas {student.classroom_name || "lain"}
          </span>
        )}
      </td>
      <td className="max-sm:col-span-full sm:text-center">
        <span className={`inline-block whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium ${tone}`}>{label}</span>
      </td>
      <td data-label="Skor" className="sm:text-center">
        {status === "PENDING_GRADING" || score == null ? "-" : (
          <span className={`font-semibold ${score >= 75 ? "text-emerald-700" : score >= 50 ? "text-amber-700" : "text-red-700"}`}>
            {score}<span className="text-xs font-normal text-muted-foreground">/100</span>
          </span>
        )}
      </td>
      <td data-label="Waktu Pengumpulan" className="sm:text-center">
        {timestamp && Number.isFinite(instant) ? (
          <time dateTime={timestamp}>{date.format(instant)}
            <span className="block text-xs text-muted-foreground">{time.format(instant)} WIB</span>
          </time>
        ) : "-"}
      </td>
      <td className="text-right sm:!pr-5">
        {href ? (
          <Link href={href} prefetch={false} aria-label={actionLabel} className={actionClass}>
            {action}
          </Link>
        ) : onView ? (
          <button type="button" onClick={onView} aria-label={actionLabel} className={actionClass}>{action}</button>
        ) : <span className="text-muted-foreground max-sm:hidden">-</span>}
      </td>
    </tr>
  );
}
