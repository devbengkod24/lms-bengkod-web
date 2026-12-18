import { formatGrade } from "./GradeBreakdown";

type Score = number | string | null;

function SummaryValue({ title, score, weight, primary = false }: {
  title: string;
  score?: Score;
  weight?: Score;
  primary?: boolean;
}) {
  const value = formatGrade(score, 1);
  return (
    <div className={`flex flex-col items-center justify-center px-1 py-2 ${primary ? "col-span-full sm:col-span-1" : "border-line sm:border-l odd:border-l"}`}>
      <dt className="text-center text-[13px] font-medium text-text">{title}</dt>
      <dd className={`mt-1 tabular-nums ${primary ? "text-[28px] font-bold leading-9 text-navy800" : "text-2xl font-semibold text-ink"}`}>
        {value ?? <span aria-label="Belum ada nilai" className="text-muted-foreground">—</span>}
      </dd>
      {weight != null && <dd className="mt-1 text-xs text-muted-foreground">Bobot {weight}%</dd>}
    </div>
  );
}

export function FinalSummarySection({ summary, weights, isFree = false }: {
  summary?: { final_score?: Score; course_score?: Score; assignment_score?: Score };
  weights?: { course?: { course_pct?: Score }; assignment?: { assignment_pct?: Score } };
  isFree?: boolean;
}) {
  if (!summary) return null;
  return (
    <dl aria-label="Ringkasan nilai" className={`grid pb-2 ${isFree ? "sm:grid-cols-2" : "grid-cols-2 gap-y-2 sm:grid-cols-3"}`}>
      <SummaryValue title="Nilai Akhir" score={summary.final_score} primary />
      <SummaryValue title="Nilai Kursus" score={summary.course_score} weight={weights?.course?.course_pct} />
      {!isFree && <SummaryValue title="Nilai Penugasan" score={summary.assignment_score} weight={weights?.assignment?.assignment_pct} />}
    </dl>
  );
}
