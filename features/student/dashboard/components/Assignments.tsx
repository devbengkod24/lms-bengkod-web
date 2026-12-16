import Link from "next/link";
import { RiArrowRightSLine, RiFileList3Line } from "@remixicon/react";

export interface AssignmentItem {
  id: number;
  source: "classroom" | "course";
  title: string;
  type: string;
  end_time: string | null;
  is_open: boolean;
  is_closed: boolean;
  classroom: { id: number; name: string } | null;
  course: { id: number; title: string } | null;
}

const typeLabel: Record<string, string> = {
  task: "Tugas", uts: "UTS", uas: "UAS", ASSIGNMENT: "Tugas Kursus", QUIZ: "Kuis Kursus", REGULAR: "Konten",
};

export function DashboardAssignments({ assignments }: { assignments: AssignmentItem[] }) {
  return (
    <section className="rounded-xl border border-line bg-surface p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-ink">Tugas & Evaluasi</h2>
          <p className="text-xs text-muted-foreground">Daftar tugas dan kuis yang perlu diselesaikan</p>
        </div>
        <span className="rounded-md bg-navy50 px-2 py-1 text-xs font-semibold text-navy800">
          {assignments.filter((assignment) => assignment.is_open && !assignment.is_closed).length} aktif
        </span>
      </div>
      {assignments.length === 0 ? (
        <p className="py-6 text-center text-sm text-muted-foreground">Belum ada tugas yang perlu dikumpulkan.</p>
      ) : (
        <ul className="space-y-3">
          {assignments.map((assignment, index) => {
            const classroom = assignment.source === "classroom" ? assignment.classroom : null;
            const context = classroom?.name ?? assignment.course?.title;
            const deadline = assignment.end_time
              ? new Date(assignment.end_time).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" })
              : "Tanpa batas waktu";
            const content = (
              <>
                <RiFileList3Line aria-hidden="true" className="size-9 shrink-0 rounded-lg bg-navy50 p-2 text-navy800" />
                <div className="min-w-0 flex-1">
                  <p className="break-words text-sm font-semibold text-ink">{assignment.title}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{[context, deadline].filter(Boolean).join(" · ")}</p>
                </div>
                <div className="ml-12 flex flex-wrap items-center gap-2 sm:ml-0">
                  <span className="rounded-md bg-navy50 px-2 py-1 text-xs font-semibold text-navy800">{typeLabel[assignment.type] ?? assignment.type}</span>
                  <span className={`rounded-md px-2 py-1 text-xs font-medium ${assignment.is_closed ? "bg-canvas text-text" : "bg-dangerBg text-danger"}`}>
                    {assignment.is_closed ? "Ditutup" : "Belum dikumpulkan"}
                  </span>
                  {classroom && <RiArrowRightSLine aria-hidden="true" className="size-4 text-navy800" />}
                </div>
              </>
            );
            const row = "flex flex-wrap items-center gap-3 rounded-lg border border-line p-3 transition-colors";
            return (
              <li key={`${assignment.source}-${assignment.id}-${index}`}>
                {classroom
                  ? <Link className={`${row} hover:bg-navy50`} href={`/dashboard/student/classroom/${classroom.id}/assignment/${assignment.id}`}>{content}</Link>
                  : <div className={row}>{content}</div>}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
