import type { AnswerProps } from "../../types/submissionDetail";
import { parseMultipleAnswer } from "@/app/lib/quiz";
import { isManualGradingField } from "@/app/api/kursus";
import { ScoreInput } from "./ScoreInput";

export function QuizQuestionCard({ index, ...props }: AnswerProps & { index: number }) {
  const { q, answer } = props;
  const options = q.options ?? [];
  const qType = q.type || "single";
  const selected = qType === "multiple" && q.options
    ? parseMultipleAnswer(answer?.value_text ?? "", options.map(option => option.label))
    : [answer?.value_text];

  return (
    <div className="bg-white rounded-xl p-2">
      {/* Question header */}
      <div className="flex items-baseline justify-between gap-2 mb-3">
        <div className="flex items-baseline gap-2">
          <span className="text-base font-medium text-neutral1">
            {index + 1}. {q.content || "Pertanyaan"}
          </span>
          <span className="text-xs text-neutral3">· {answer?.score || "0"} poin</span>
        </div>
        {(q.type === "single" || q.type === "multiple" || q.type === "shorttext" || q.type === "number") && (
          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${Number(answer?.score || 0) > 0 ? "bg-blue-100 text-blue-600" : "bg-red-100 text-red-600"}`}>
            {Number(answer?.score || 0) > 0 ? "Benar" : "Salah"}
          </span>
        )}
      </div>

      {(qType === "single" || qType === "multiple") && q.options && (
        <div className="space-y-1">
          {options
            .slice()
            .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0))
            .map((opt) => {
              const isStudentAnswer = selected.includes(opt.label);
              const isCorrectOption = opt.is_correct === true;
              const isCorrect = isStudentAnswer && isCorrectOption;
              const isWrong = isStudentAnswer && !isCorrectOption;
              return (
                <div
                  key={opt.id}
                  className={`flex items-center gap-2 p-2 rounded-lg border ${isCorrect
                      ? "border-blue-500 bg-blue-50"
                      : isWrong
                        ? "border-neutral4 bg-neutral5"
                        : "border-neutral4"
                    }`}
                >
                  <div
                    className={`w-4 h-4 ${qType === "single" ? "rounded-full" : "rounded"} flex items-center justify-center shrink-0 ${isCorrect
                        ? "bg-blue-500 text-white"
                        : isWrong
                          ? "bg-red-500 text-white"
                          : "border-2 border-neutral4"
                      }`}
                  >
                    {isCorrect && (
                      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    )}
                    {isWrong && (
                      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="18" y1="6" x2="6" y2="18" />
                        <line x1="6" y1="6" x2="18" y2="18" />
                      </svg>
                    )}
                  </div>
                  <span className="text-sm text-neutral1">{opt.label}</span>
                  {isCorrect && (
                    <span className="ml-auto text-xs text-blue-600 font-medium">Jawaban Benar</span>
                  )}
                  {!isStudentAnswer && isCorrectOption && (
                    <span className="ml-auto text-xs text-blue-600 font-medium">Jawaban Benar</span>
                  )}
                </div>
              );
            })}
        </div>
      )}

      {/* Auto graded: shorttext / number */}
      {(q.type === "shorttext" || q.type === "number") && (
        <div className="space-y-3">
          <div className={`p-4 rounded-lg border ${Number(answer?.score || 0) > 0 ? "bg-blue-50 border-blue-200" : "bg-red-50 border-red-200"}`}>
            <p className="text-sm text-neutral2 mb-1">Your Answer:</p>
            <p className="text-base text-neutral1 font-medium">
              {answer?.value_text || "-"}
            </p>
          </div>
          {Number(answer?.score || 0) === 0 && (
            q.correct_answer_text ? (
              <div className="w-full inline-flex items-center gap-2 px-4 py-2 bg-gray-100 border border-gray-200 rounded-md">
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-400 shrink-0">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="16" x2="12" y2="12" />
                  <line x1="12" y1="8" x2="12.01" y2="8" />
                </svg>
                <span className="text-sm text-gray-500 font-medium">Jawaban Benar:</span>
                <span className="text-sm text-gray-700 font-medium">{q.correct_answer_text}</span>
              </div>
            ) : (
              <div className="w-full inline-flex items-center gap-2 px-4 py-2 bg-blue-50 border border-blue-200 rounded-md">
                <span className="text-sm text-blue-700 font-medium">Menunggu dinilai oleh Asisten</span>
              </div>
            )
          )}
        </div>
      )}

      {/* Manual graded: essay / long text */}
      {isManualGradingField(q) && (
        <div className="space-y-3">
          <div className="p-4 bg-neutral5 rounded-lg border border-neutral4">
            <p className="text-sm text-neutral2 mb-1">Your Answer:</p>
            <p className="text-base text-neutral1 font-medium">
              {answer?.value_text || "-"}
            </p>
          </div>
          <ScoreInput {...props} />
        </div>
      )}
    </div>
  );
}
