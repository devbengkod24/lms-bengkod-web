import type { StudentSubmission } from "../../types/submissionDetail";

const badges = {
  IN_PROGRESS: ["Sedang Dikerjakan", "bg-slate-100 text-slate-700"],
  SUBMITTED: ["Terkumpul", "bg-[#EFF4FF] text-navy800"],
  PENDING_GRADING: ["Perlu Dinilai", "bg-orange-50 text-orange-800"],
  GRADED: ["Sudah Dinilai", "bg-emerald-50 text-emerald-800"],
};

type Summary = Pick<StudentSubmission,
  "student_name" | "student" | "status" | "total_score" | "shown_attempt_number"
>;

export function AssistantSubmissionSummary({ submission, date }: { submission: Summary; date: string }) {
  const name = submission.student_name || submission.student?.name || "Mahasiswa";
  const status = submission.status && badges[submission.status];
  const pending = submission.status === "PENDING_GRADING";
  return (
    <section aria-label="Ringkasan jawaban" className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-line bg-white p-4 sm:p-5">
      <div className="flex min-w-0 items-center gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-navy50 text-sm font-bold text-navy800" aria-hidden>
          {name.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join("").toUpperCase()}
        </span>
        <div className="min-w-0">
          <h2 className="break-words text-base font-semibold text-ink">{name}</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            {date !== "-" ? `Dikumpulkan ${date} WIB` : "Waktu pengumpulan tidak tersedia"}
            {submission.shown_attempt_number != null && ` · Percobaan ke-${submission.shown_attempt_number}`}
          </p>
        </div>
      </div>
      <div className="flex items-center justify-between gap-5 max-sm:w-full">
        {status && <span className={`rounded-md px-2.5 py-1 text-xs font-medium ${status[1]}`}>{status[0]}</span>}
        <div className="border-l border-line pl-5 text-right">
          <div className="text-xs text-muted-foreground">Total Skor</div>
          <strong className="text-xl tabular-nums text-navy900">
            {pending || submission.total_score == null ? "-" : (
              <>{Number(submission.total_score)}<span className="text-sm font-normal text-muted-foreground"> / 100</span></>
            )}
          </strong>
        </div>
      </div>
    </section>
  );
}
