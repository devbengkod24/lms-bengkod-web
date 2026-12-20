import { isManualGradingField } from "@/app/api/kursus";
import { parseMultipleAnswer } from "@/app/lib/quiz";
import type { AnswerProps } from "../../types/submissionDetail";
import { AnswerAttachment } from "./AnswerAttachment";
import { ScoreInput } from "./ScoreInput";

type ResponseProps = Pick<AnswerProps, "q" | "answer">;

function AnswerOptions({ q, answer }: ResponseProps) {
  const options = q.options ?? [];
  const selected = q.type === "multiple"
    ? parseMultipleAnswer(answer?.value_text ?? "", options.map(option => option.label))
    : [answer?.value_text];
  return (
    <ol className="space-y-2">
      {options.slice().sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0)).map((option, index) => {
        const picked = selected.includes(option.label);
        const correct = option.is_correct === true;
        const color = correct ? "border-emerald-200 bg-emerald-50 text-emerald-900"
          : picked ? "border-red-200 bg-red-50 text-red-800" : "border-line text-text";
        return (
          <li key={option.id} className={`flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border px-3.5 py-3 text-sm ${color}`}>
            <span className="font-semibold">{String.fromCharCode(65 + index)}</span>
            <span className="min-w-0 flex-1 whitespace-pre-wrap [overflow-wrap:anywhere]">{option.label}</span>
            {(picked || correct) && (
              <span className="text-xs font-semibold max-sm:w-full max-sm:pl-6">
                {picked ? "Jawaban mahasiswa" : "Kunci jawaban"}
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}

export function AssistantAnswerCard({ quiz, index, ...props }: AnswerProps & { quiz: boolean; index: number }) {
  const { q, answer } = props;
  const locked = !quiz && (q.is_locked ?? true);
  const file = q.type === "file" || q.type === "file_upload";
  const manual = quiz ? isManualGradingField(q) : !locked;
  const choice = quiz && (!q.type || q.type === "single" || q.type === "multiple");
  const correct = Number(answer?.score || 0) > 0;
  const automatic = !locked && !manual;
  const [status, tone] = !answer ? ["Belum Dijawab", "bg-slate-100 text-slate-600"]
    : manual ? ["Penilaian Manual", "bg-navy50 text-navy800"]
    : correct ? ["Benar", "bg-emerald-50 text-emerald-800"] : ["Salah", "bg-red-50 text-red-800"];

  return (
    <article className="min-w-0 space-y-4 rounded-xl border border-line bg-white p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-navy800">
          {locked ? file ? "Lampiran tugas" : "Instruksi tugas" : `Soal ${index + 1}`}
        </h2>
        {!locked && (
          <div className="flex items-center gap-3">
            <span className={`rounded-md px-2.5 py-1 text-xs font-medium ${tone}`}>{status}</span>
            {automatic && (
              <span className="text-sm font-medium tabular-nums text-ink">
                {answer?.score == null ? "-" : Number(answer.score)}
                {q.points != null && ` / ${q.points}`} poin
              </span>
            )}
          </div>
        )}
      </div>
      {!(locked && file) && q.content && (
        <p className="whitespace-pre-wrap text-base font-semibold leading-relaxed text-ink [overflow-wrap:anywhere]">{q.content}</p>
      )}
      {choice ? <AnswerOptions q={q} answer={answer} /> : file ? (
        <AnswerAttachment q={q} answer={answer} locked={locked} />
      ) : !locked && (
        <div className="space-y-2">
          <h3 className="text-sm font-medium text-muted-foreground">Jawaban Mahasiswa</h3>
          <p className="whitespace-pre-wrap rounded-lg border border-line bg-slate-50 p-4 text-sm leading-relaxed [overflow-wrap:anywhere]">
            {answer?.value_text || "Tidak ada jawaban"}
          </p>
          {automatic && !correct && (
            <p className="text-sm font-medium text-navy800">
              {q.correct_answer_text ? `Kunci jawaban: ${q.correct_answer_text}` : "Menunggu penilaian asisten"}
            </p>
          )}
        </div>
      )}
      {manual && <ScoreInput {...props} assistant />}
    </article>
  );
}
