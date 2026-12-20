import type { AnswerProps } from "../../types/submissionDetail";

export function ScoreInput({ q, scores, answer, handleScoreChange, assistant }: AnswerProps & { assistant?: boolean }) {
  if (assistant) {
    return (
      <label className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4 text-sm font-medium text-ink">
        Nilai
        <span className="flex items-center gap-2">
          <input
            type="number" min="0" max={q.points || 0} disabled={!answer}
            value={scores[q.id] || 0}
            onChange={e => handleScoreChange(q.id, parseInt(e.target.value) || 0)}
            className="h-10 w-24 rounded-lg border border-lineStrong px-3 text-center font-semibold text-navy900 outline-none focus:border-navy700 focus:ring-2 focus:ring-navy100 disabled:bg-slate-100"
          />
          <span className="text-muted-foreground">/ {q.points || 0} poin</span>
        </span>
      </label>
    );
  }
  return (
    <div className="flex items-center gap-3">
      <span className="text-sm font-medium text-neutral2">Nilai:</span>
      <input
        type="number"
        min="0"
        max={q.points || 0}
        value={scores[q.id] || 0}
        disabled={!answer}
        onChange={(e) => handleScoreChange(q.id, parseInt(e.target.value) || 0)}
        className="w-16 px-2 py-1.5 border-2 border-blue-400 rounded-lg text-sm font-bold text-blue-700 text-center focus:outline-none focus:border-blue-500"
      />
      <span className="text-sm text-neutral3">/ {q.points || 0} poin</span>
    </div>
  );
}
