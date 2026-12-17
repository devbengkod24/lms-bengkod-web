import { formatGrade } from "./GradeBreakdown";

function SummaryRow({ title, description, score, className }: {
  title: string; description: string; score?: number | string; className: string;
}) {
  return <div className="flex items-center justify-between gap-3 px-4 py-3">
    <div>
      <h4 className="text-sm font-semibold text-ink">{title}</h4>
      <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>
    </div>
    <span className={"text-sm font-semibold tabular-nums " + className}>{formatGrade(score, 1) ?? "—"}</span>
  </div>;
}

export function FinalSummarySection({ summary, weights, isFree = false }) {
  if (!summary) return null;
  const courseWeight = weights?.course?.course_pct;
  const assignmentWeight = weights?.assignment?.assignment_pct;

  return (
    <section className="overflow-hidden rounded-xl border border-line bg-surface">
      <h3 className="border-b border-line bg-canvas/70 px-4 py-3 text-sm font-semibold text-ink">Ringkasan Nilai</h3>
      <div className="divide-y divide-line/70">
        <SummaryRow title={courseWeight == null ? "Kursus" : "Kursus (" + courseWeight + "%)"}
          description="Dihitung dari gabungan seluruh kuis di semua materi."
          score={summary.course_score} className="text-success" />
        {!isFree && <SummaryRow title={assignmentWeight == null ? "Tugas" : "Tugas (" + assignmentWeight + "%)"}
          description="Gabungan nilai Komponen Penugasan serta UTS dan UAS."
          score={summary.assignment_score} className="text-warning" />}
        <div className="flex items-center justify-between gap-3 bg-navy50 px-4 py-3 text-navy800">
          <h4 className="text-sm font-semibold">Nilai Akhir</h4>
          <strong className="text-lg font-semibold tabular-nums">{formatGrade(summary.final_score, 1) ?? "—"}</strong>
        </div>
      </div>
    </section>
  );
}
