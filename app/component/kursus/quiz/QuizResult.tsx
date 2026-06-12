"use client";

interface SubmittedAnswer {
  builder_field_id: number;
  value_text: string;
  score?: number | null;
  attempt_number?: number;
  is_best?: boolean;
}

interface QuizOption {
  id: number;
  label: string;
  is_correct?: boolean;
}

interface QuizQuestion {
  id: number;
  type: "single" | "multiple" | "shorttext" | "longtext" | "number";
  content: string;
  points: number;
  options?: QuizOption[];
  correct_answer_text?: string;
}

interface QuizResultProps {
  quizTitle: string;
  questions: QuizQuestion[];
  answers: SubmittedAnswer[];
  submittedAt: string;
  score?: string;
  totalPoints?: number;
  status?: string;
  onReAttempt?: () => void;
  attemptsUsed?: number;
  attemptsLeft?: number | null;
  bestScore?: number;
}

export default function QuizResult({
  quizTitle,
  questions,
  answers,
  submittedAt,
  score,
  totalPoints,
  status,
  onReAttempt,
  attemptsUsed,
  attemptsLeft,
  bestScore,
}: QuizResultProps) {
  const formatDate = (dateString: string) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "Invalid Date";
    return date.toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getAnswerForQuestion = (questionId: number) => {
    // Ambil jawaban dari LATEST attempt (last in array for that questionId)
    const matches = answers.filter((a) => a.builder_field_id === questionId);
    const latest = matches[matches.length - 1];
    return latest?.value_text || "";
  };

  const getScoreForQuestion = (questionId: number) => {
    // Ambil score dari LATEST attempt (last in array for that questionId)
    const matches = answers.filter((a) => a.builder_field_id === questionId);
    const latest = matches[matches.length - 1];
    if (latest?.score === undefined || latest?.score === null) return "0";
    return String(latest.score);
  };

  const formatScore = (scoreStr: string) => {
    const num = parseFloat(scoreStr);
    return Number.isInteger(num) ? num.toString() : scoreStr;
  };

  const isShortText = (type: string) => type === "shorttext";
  const isLongText = (type: string) => type === "longtext";
  const isNumber = (type: string) => type === "number";
  const isSingleOrMultiple = (type: string) => type === "single" || type === "multiple";

  const canReAttempt = onReAttempt && attemptsLeft !== 0 && status !== "PENDING_GRADING";
  const isPendingGrading = status === "PENDING_GRADING";
  const hasLongTextQuestion = questions.some((q) => q.type === "longtext");

  return (
    <div className="max-w-6xl mx-auto px-6 py-6">
      {/* Quiz Title & Meta */}
      <div className="mb-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold text-neutral1 mb-1">{quizTitle}</h2>
            <p className="text-sm text-neutral2">Terkumpul pada {formatDate(submittedAt)}</p>
          </div>

          {/* Score Display - Right Side - hanya jika pending grading DAN ada longtext question */}
          {isPendingGrading && hasLongTextQuestion ? (
            <div className="text-right">
              <div className="flex items-center justify-end gap-2 text-amber-600">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
                <span className="font-medium">Menunggu Dinilai</span>
              </div>
              <p className="text-xs text-neutral3 mt-1">
                Skor Terbaik: {bestScore !== undefined ? bestScore : "—"}
              </p>
            </div>
          ) : score !== undefined && totalPoints !== undefined ? (
            <div className="text-right">
              <div className="flex items-baseline justify-end gap-0.5">
                <span className="text-3xl font-bold text-green-600">{formatScore(score)}</span>
                <span className="text-lg text-neutral3">/ {totalPoints}</span>
              </div>
              {bestScore !== undefined && (
                <p className="text-xs text-neutral3 mt-1">Skor Terbaik: {bestScore}</p>
              )}
            </div>
          ) : null}
        </div>
      </div>

      {/* Results */}
      <div className="space-y-6">
        {questions.map((q, index) => {
          const studentAnswer = getAnswerForQuestion(q.id);
          const studentScore = getScoreForQuestion(q.id);

          return (
            <div key={q.id} className="bg-white rounded-xl p-2">
              {/* Question header */}
              <div className="flex items-baseline justify-between gap-2 mb-3">
                <div className="flex items-baseline gap-2">
                  <span className="text-base font-medium text-neutral1">
                    {index + 1}. {q.content || "Pertanyaan"}
                  </span>
                  <span className="text-xs text-neutral3">· {formatScore(studentScore)} poin</span>
                </div>
                {(q.type === "single" || q.type === "multiple" || isShortText(q.type) || isNumber(q.type)) && (
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${Number(studentScore) > 0 ? "bg-blue-100 text-blue-600" : "bg-red-100 text-red-600"}`}>
                    {Number(studentScore) > 0 ? "Benar" : "Salah"}
                  </span>
                )}
              </div>

              {/* Answer based on type */}
              {q.type === "single" && q.options && (
                <div className="space-y-1">
                  {/* Single Choice - circle radio style */}
                  {q.options.map((opt) => {
                    const isStudentAnswer = studentAnswer === opt.label;
                    const isCorrectOption = opt.is_correct === true;
                    const isCorrect = isStudentAnswer && isCorrectOption;
                    const isWrong = isStudentAnswer && !isCorrectOption;
                    return (
                      <div
                        key={opt.id}
                        className={`flex items-center gap-2 p-2 rounded-lg border ${
                          isCorrect
                            ? "border-blue-500 bg-blue-50"
                            : isWrong
                            ? "border-neutral4 bg-neutral5"
                            : isCorrectOption
                            ? "border-neutral4"
                            : "border-neutral4"
                        }`}
                      >
                        <div
                          className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 ${
                            isCorrect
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
                        {isCorrectOption && !isStudentAnswer && (
                          <span className="ml-auto text-xs text-blue-600 font-medium">Jawaban Benar</span>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {q.type === "multiple" && q.options && (
                <div className="space-y-1">
                  {/* Multiple Choice - square checkbox style */}
                  {q.options.map((opt) => {
                    const studentAnswers = studentAnswer ? studentAnswer.split(", ").map(a => a.trim()) : [];
                    const isStudentAnswer = studentAnswers.includes(opt.label);
                    const isCorrectOption = opt.is_correct === true;
                    const isCorrect = isStudentAnswer && isCorrectOption;
                    const isWrong = isStudentAnswer && !isCorrectOption;
                    // Correct answer that student didn't select - just show label, no fill/checkmark
                    const isMissedCorrect = !isStudentAnswer && isCorrectOption;
                    return (
                      <div
                        key={opt.id}
                        className={`flex items-center gap-2 p-2 rounded-lg border ${
                          isCorrect
                            ? "border-blue-500 bg-blue-50"
                            : isWrong
                            ? "border-neutral4 bg-neutral5"
                            : "border-neutral4"
                        }`}
                      >
                        <div
                          className={`w-4 h-4 rounded flex items-center justify-center shrink-0 ${
                            isCorrect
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
                        {isMissedCorrect && (
                          <span className="ml-auto text-xs text-blue-600 font-medium">Jawaban Benar</span>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Short Text / Long Text / Number - needs manual grading */}
              {(isShortText(q.type) || isLongText(q.type) || isNumber(q.type)) && (
                <div className="space-y-3">
                  <div className={`p-4 rounded-lg border ${Number(studentScore) > 0 ? "bg-blue-50 border-blue-200" : "bg-red-50 border-red-200"}`}>
                    <p className="text-sm text-neutral2 mb-1">Your Answer:</p>
                    <p className="text-base text-neutral1 font-medium">
                      {studentAnswer || "-"}
                    </p>
                  </div>
                  {Number(studentScore) === 0 && q.correct_answer_text && (
                    <div className="w-full inline-flex items-center gap-2 px-4 py-2 bg-gray-100 border border-gray-200 rounded-md">
                      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-400 shrink-0">
                        <circle cx="12" cy="12" r="10" />
                        <line x1="12" y1="16" x2="12" y2="12" />
                        <line x1="12" y1="8" x2="12.01" y2="8" />
                      </svg>
                      <span className="text-sm text-gray-500 font-medium">Jawaban Benar:</span>
                      <span className="text-sm text-gray-700 font-medium">{q.correct_answer_text}</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Re-attempt Button - selalu tampil jika attemptsLeft > 0, tapi disabled saat pending grading */}
      {attemptsLeft !== 0 && onReAttempt && (
        <div className="mt-8 flex justify-end">
          <button
            onClick={onReAttempt}
            disabled={isPendingGrading}
            className={`px-6 py-2.5 rounded-lg font-medium transition-colors text-sm ${
              isPendingGrading
                ? "bg-neutral4 text-neutral2 cursor-not-allowed"
                : "bg-primary1 hover:bg-primary2 text-white"
            }`}
          >
            {isPendingGrading ? "Kerjakan Lagi" : "Kerjakan Lagi"}
          </button>
        </div>
      )}
    </div>
  );
}