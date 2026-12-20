interface SubmissionProgressProps {
  submitted: number;
  total: number;
}

export function SubmissionProgress({ submitted, total }: SubmissionProgressProps) {
  const progress = total > 0 ? Math.round((submitted / total) * 100) : 0;
  return (
    <div className="w-full sm:w-48">
      <div className="flex justify-between gap-2 whitespace-nowrap text-xs tabular-nums text-muted-foreground">
        <span><strong className="text-sm text-ink">{submitted}/{total}</strong> mahasiswa</span>
        <span>{progress}%</span>
      </div>
      <div aria-hidden="true" className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-line">
        <div className={`h-full rounded-full ${total > 0 && submitted === total ? "bg-emerald-600" : "bg-navy800"}`}
          style={{ width: `${progress}%` }} />
      </div>
    </div>
  );
}
