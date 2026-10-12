"use client";

import { parseMultipleAnswer } from "@/app/lib/quiz";

interface SubmittedAnswer {
  builder_field_id: number;
  value_text: string;
  score?: string | null;
  attempt_number?: number;
  is_best?: boolean;
}

interface QuizOption {
  id: number;
  label: string;
  is_correct?: boolean | null;
}

interface QuizQuestion {
  id: number;
  type: "single" | "multiple" | "shorttext" | "longtext" | "number";
  content: string;
  points: number;
  options?: QuizOption[];
  correct_answer_text?: string | null;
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
  latestScore?: number;
  passingGrade?: number | null;
  isClassExpired?: boolean;
  contentId?: number;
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
  latestScore,
  passingGrade,
  isClassExpired = false,
  contentId,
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

  // Tambah fungsi helper
  const getScoreColor = () => {
    if (!passingGrade || score === undefined) return "text-green-600";
    return Number(score) >= passingGrade ? "text-green-600" : "text-red-500";
  };

  const getAnswerForQuestion = (questionId: number) => {
    // Ambil jawaban dari LATEST attempt (last in array for that questionId)
    const matches = answers.filter((a) => a.builder_field_id === questionId);
    const latest = matches[matches.length - 1];
    return latest?.value_text || "";
  };

  // Score dari LATEST attempt; null = soal manual yang belum dinilai asisten.
  const getScoreForQuestion = (questionId: number): string | null => {
    const matches = answers.filter((a) => a.builder_field_id === questionId);
    const latest = matches[matches.length - 1];
    if (latest?.score === undefined) return "0";
    return latest.score;
  };

  const formatScore = (scoreStr: string) => {
    const num = parseFloat(scoreStr);
    return Number.isInteger(num) ? num.toString() : scoreStr;
  };

  // Kunci disembunyikan BE (null) atau tidak dikirim: jangan tandai benar/salah.
  const hasAnswerKey = (q: QuizQuestion) =>
    q.type === "single" || q.type === "multiple"
      ? (q.options ?? []).some((o) => o.is_correct != null)
      : q.correct_answer_text != null;

  const isShortText = (type: string) => type === "shorttext";
  const isLongText = (type: string) => type === "longtext";
  const isNumber = (type: string) => type === "number";
  const isSingleOrMultiple = (type: string) => type === "single" || type === "multiple";

  const canReAttempt = onReAttempt && attemptsLeft !== 0 && status !== "PENDING_GRADING" && !isClassExpired; const isPendingGrading = status === "PENDING_GRADING";
  const hasLongTextQuestion = questions.some((q) => q.type === "longtext");

  return (
    <div className="w-full pb-6">
      {/* Quiz Meta */}
      <div className="mb-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs sm:text-sm text-neutral2 mt-1">Terkumpul pada {formatDate(submittedAt)}</p>
          </div>

          {/* Score Display - Right Side */}
          {isPendingGrading && hasLongTextQuestion ? (
            <div className="text-right">
              <div className="flex items-center justify-end gap-2 text-amber-600">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
                <span className="text-xs sm:text-base font-medium">Menunggu Dinilai</span>
              </div>
              <p className="text-xs text-neutral3 mt-1">
                Skor Terbaik: {bestScore !== undefined ? bestScore : "—"}
              </p>
            </div>
          ) : score !== undefined && totalPoints !== undefined ? (
            <div className="text-right">
              <div className="flex items-baseline justify-end gap-0.5">
                <span className={`text-xl sm:text-3xl font-semibold ${getScoreColor()}`}>
                  {formatScore(score)}
                </span>
                <span className="text-sm sm:text-lg text-neutral3">/ {totalPoints}</span>
              </div>
              {latestScore !== undefined && (
                <p className="text-xs text-neutral3 mt-1">Skor percobaan terakhir: {formatScore(String(latestScore))}</p>
              )}
            </div>
          ) : null}
        </div>
      </div>

      {latestScore !== undefined && (
        <p className="text-sm font-medium text-neutral2 mb-3">
          Jawaban percobaan terakhir ({isPendingGrading ? "menunggu dinilai" : `skor ${formatScore(String(latestScore))}`})
        </p>
      )}

      {/* Results */}
      <div className="space-y-6">
        {questions.map((q, index) => {
          const studentAnswer = getAnswerForQuestion(q.id);
          const studentScore = getScoreForQuestion(q.id);
          const keyed = hasAnswerKey(q);

          return (
            <div key={q.id} className="bg-white rounded-xl shadow-sm border border-neutral4 p-6 flex flex-col">
              {/* Card Header - Badges only */}
              <div className="flex items-center justify-end mb-3">
                <div className="flex items-center gap-2">
                  {studentScore === null ? (
                    <div className="px-3 py-1 bg-amber-50 text-amber-600 text-xs font-semibold rounded-full">
                      Menunggu penilaian
                    </div>
                  ) : (
                    <div className="px-3 py-1 bg-[#E8F0FE] text-[#1A73E8] text-xs font-semibold rounded-full">
                      {formatScore(studentScore)} / {q.points} poin
                    </div>
                  )}
                  {keyed && studentScore !== null && (q.type === "single" || q.type === "multiple" || isShortText(q.type) || isNumber(q.type)) && (
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${Number(studentScore) > 0 ? "bg-blue-100 text-blue-600" : "bg-red-100 text-red-600"}`}>
                      {Number(studentScore) > 0 ? "Benar" : "Salah"}
                    </span>
                  )}
                </div>
              </div>

              {/* Question Content (number inline with question) */}
              <div className="text-sm font-semibold text-[#0F172A] mb-4 leading-relaxed flex gap-1.5">
                <span>{index + 1}.</span>
                <span>{q.content || "Pertanyaan"}</span>
              </div>

              {/* Answer based on type */}
              {q.type === "single" && q.options && (
                <div className="space-y-2 mb-2">
                  {q.options.map((opt) => {
                    const isStudentAnswer = studentAnswer === opt.label;
                    const isCorrectOption = opt.is_correct === true;
                    const isCorrect = keyed && isStudentAnswer && isCorrectOption;
                    const isWrong = keyed && isStudentAnswer && !isCorrectOption;
                    return (
                      <div
                        key={opt.id}
                        className="flex items-start gap-2.5 py-1.5 text-sm"
                      >
                        <div
                          className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                            isCorrect
                              ? "bg-blue-500 text-white"
                              : isWrong
                                ? "bg-red-500 text-white"
                                : isStudentAnswer
                                  ? "bg-neutral3"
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
                        <span className={`${isStudentAnswer ? "text-[#1A73E8] font-semibold" : "text-[#475569]"}`}>
                          {opt.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}

              {q.type === "multiple" && q.options && (
                <div className="space-y-2 mb-2">
                  {q.options.map((opt) => {
                    const studentAnswers = parseMultipleAnswer(studentAnswer, (q.options ?? []).map((o) => o.label));
                    const isStudentAnswer = studentAnswers.includes(opt.label);
                    const isCorrectOption = opt.is_correct === true;
                    const isCorrect = keyed && isStudentAnswer && isCorrectOption;
                    const isWrong = keyed && isStudentAnswer && !isCorrectOption;
                    const isMissedCorrect = !isStudentAnswer && isCorrectOption;
                    return (
                      <div
                        key={opt.id}
                        className="flex items-start gap-2.5 py-1.5 text-sm"
                      >
                        <div
                          className={`w-4 h-4 rounded flex items-center justify-center shrink-0 mt-0.5 ${
                            isCorrect
                              ? "bg-blue-500 text-white"
                              : isWrong
                                ? "bg-red-500 text-white"
                                : isStudentAnswer
                                  ? "bg-neutral3"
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
                        <span className={`${isStudentAnswer ? "text-[#1A73E8] font-semibold" : "text-[#475569]"}`}>
                          {opt.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Short Text / Long Text / Number - needs manual grading */}
              {(isShortText(q.type) || isLongText(q.type) || isNumber(q.type)) && (
                <div className="space-y-3">
                  <div className="p-4 rounded-lg border border-neutral4 bg-neutral5">
                    <p className="text-sm text-neutral2 mb-1">Your Answer:</p>
                    <p className="text-base text-neutral1 font-medium">
                      {studentAnswer || "-"}
                    </p>
                  </div>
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
            disabled={isPendingGrading || isClassExpired}
            className={`px-6 py-2.5 rounded-lg font-medium transition-colors text-sm ${isPendingGrading || isClassExpired
              ? "bg-neutral4 text-neutral2 cursor-not-allowed"
              : "bg-primary1 hover:bg-primary2 text-white"
              }`}
          >
            Kerjakan Lagi
          </button>
        </div>
      )}
    </div>
  );
}