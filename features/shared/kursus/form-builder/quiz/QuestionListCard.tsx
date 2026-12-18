import { FIELD_TYPE_LABELS } from "@/app/api/admin/course";
import { totalPoints, type QuizQuestion } from "./quizModel";
import { card, focusRing } from "./quizStyles";

interface QuestionListCardProps {
  questions: QuizQuestion[];
  activeId: string | null;
  onSelect: (id: string) => void;
}

export function QuestionListCard({ questions, activeId, onSelect }: QuestionListCardProps) {
  return (
    <section aria-labelledby="quiz-question-list" className={`${card} p-4`}>
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 id="quiz-question-list" className="!text-sm font-semibold text-ink">Daftar soal</h2>
        <span className="text-xs font-medium text-navy800">{totalPoints(questions)} poin</span>
      </div>
      {questions.length === 0 ? (
        <p className="text-xs text-slate-500">Belum ada soal.</p>
      ) : (
        <ol className="space-y-2">
          {questions.map((question, index) => {
            const active = question.id === activeId;
            return (
              <li key={question.id}>
                <button type="button" onClick={() => onSelect(question.id)} aria-current={active ? "true" : undefined}
                  className={`flex min-h-10 w-full cursor-pointer items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-xs ${focusRing} ${
                    active ? "border-navy100 bg-navy50 text-navy800" : "border-line text-text hover:bg-slate-50"}`}>
                  <span className="min-w-0 truncate">#{index + 1} {FIELD_TYPE_LABELS[question.type] ?? question.type}</span>
                  <span className={`shrink-0 ${active ? "font-semibold" : "text-slate-500"}`}>{question.points} poin</span>
                </button>
              </li>
            );
          })}
        </ol>
      )}
      <p className="mt-3 text-xs leading-5 text-slate-500">
        Klik indikator bulat atau kotak di sebelah kiri opsi untuk menetapkan kunci jawaban.
      </p>
    </section>
  );
}
