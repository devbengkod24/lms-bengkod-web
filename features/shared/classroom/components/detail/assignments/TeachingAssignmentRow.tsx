import { SubmissionProgress } from "../SubmissionProgress";
import Link, { type LinkProps } from "next/link";
import type { ReactNode } from "react";
import { RiArrowRightLine, RiDeleteBinLine, RiEditLine, RiMore2Fill } from "@remixicon/react";
import type { Assignment } from "@/app/interface/Kelas";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/features/shared/ui/dropdown-menu";
import { getAssignmentStatus } from "../../../utils/classroomAssignments";
import { iconButton } from "../DetailControls";

interface Props {
  task: Assignment;
  lecturer: boolean;
  now: number;
  badge: ReactNode;
  editHref: LinkProps["href"];
  gradeHref?: LinkProps["href"];
  onDelete: () => void;
}

const statuses = {
  upcoming: { label: "Belum Dimulai", color: "bg-blue-50 text-blue-800" },
  ongoing: { label: "Berlangsung", color: "bg-emerald-50 text-emerald-800" },
  finished: { label: "Selesai", color: "bg-slate-100 text-slate-600" },
};

const date = new Intl.DateTimeFormat("id-ID", {
  day: "2-digit", month: "short", year: "numeric", timeZone: "Asia/Jakarta",
});
const time = new Intl.DateTimeFormat("id-ID", {
  hour: "2-digit", minute: "2-digit", timeZone: "Asia/Jakarta",
});

export function TeachingAssignmentRow({ task, lecturer, now, badge, editHref, gradeHref, onDelete }: Props) {
  const submitted = lecturer ? task.student?.total_submitted : task.submission_summary?.submitted ?? task.student?.total_submitted;
  const total = lecturer ? task.student?.student_need_to_submit : task.submission_summary?.total_students ?? task.student?.student_need_to_submit;
  const deadline = lecturer ? task.deadline : task.end_time ?? task.deadline;
  const status = statuses[getAssignmentStatus(task.start_time, deadline, now)];
  const start = Date.parse(task.start_time);
  const end = Date.parse(deadline ?? "");
  return (
    <tr className="grid grid-cols-2 items-center gap-4 border-t border-line p-4 hover:bg-slate-50/70 max-sm:first:border-t-0 sm:table-row sm:[&>td]:px-3 sm:[&>td]:py-4">
      <td className="col-span-full min-w-0 sm:min-w-52 sm:!pl-5">
        <strong className="text-ink [overflow-wrap:anywhere]">{task.title}</strong>
        {Number.isFinite(start) && (
          <div className="mt-1 text-xs text-muted-foreground">Mulai {date.format(start)}, {time.format(start)} WIB</div>
        )}
        {task.file && (
          <a href={task.file} target="_blank" rel="noopener noreferrer" className="mt-1 block break-all text-xs text-navy800 hover:underline">
            {task.file.split("/").pop() || "Buka file"}
          </a>
        )}
      </td>
      <td data-label="Tipe" className="max-sm:col-span-full max-sm:flex max-sm:items-center max-sm:gap-2">
        <span className="text-xs text-muted-foreground sm:hidden">Tipe</span>
        {badge}
      </td>
      <td className="whitespace-nowrap tabular-nums">
        <span className="block text-xs text-muted-foreground sm:hidden">Tenggat</span>
        {Number.isFinite(end) ? (
          <time dateTime={deadline}>{date.format(end)}
            <span className="mt-0.5 block text-xs text-muted-foreground">{time.format(end)} WIB</span>
          </time>
        ) : "-"}
      </td>
      <td className="max-sm:text-right">
        <span className={`inline-block whitespace-nowrap rounded-md px-2 py-1 text-xs font-medium ${status.color}`}>{status.label}</span>
      </td>
      <td className="col-span-full sm:min-w-44">
        {submitted == null || total == null
          ? <span className="text-muted-foreground"><span className="sm:hidden">Pengumpulan: </span>-</span>
          : <SubmissionProgress submitted={submitted} total={total} />}
      </td>
      <td className="col-span-full sm:!pr-5">
        <div className="flex items-center justify-end gap-2">
          {gradeHref && (
            <Link href={gradeHref} prefetch={false} aria-label={`Penilaian ${task.title}`}
              className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-navy100 bg-navy50 px-3 text-[13px] font-semibold text-navy800 hover:bg-navy100 max-sm:flex-1">
              Penilaian <RiArrowRightLine size={16} aria-hidden />
            </Link>
          )}
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
              <button type="button" aria-label={`Aksi lainnya untuk ${task.title}`} className={iconButton + " !size-9"}>
                <RiMore2Fill size={18} aria-hidden />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-40 rounded-xl border-line bg-white p-1.5">
              <DropdownMenuItem asChild className="rounded-lg py-2 text-navy800 focus:bg-navy50">
                <Link href={editHref} prefetch={false}><RiEditLine aria-hidden />Edit Tugas</Link>
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={onDelete} className="rounded-lg py-2 text-danger focus:bg-red-50 focus:text-danger">
                <RiDeleteBinLine aria-hidden />Hapus Tugas
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </td>
    </tr>
  );
}
