"use client";

interface SubmittedAnswer {
  builder_field_id: number;
  value_text: string;
  score?: string;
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
}

interface QuizResultProps {
  quizTitle: string;
  questions: QuizQuestion[];
  answers: SubmittedAnswer[];
  submittedAt: string;
  score?: string;
  totalPoints?: number;
}

export default function QuizResult({ quizTitle, questions, answers, submittedAt, score, totalPoints }: QuizResultProps) {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getAnswerForQuestion = (questionId: number) => {
    const answer = answers.find((a) => a.builder_field_id === questionId);
    return answer?.value_text || "";
  };

  const getScoreForQuestion = (questionId: number) => {
    const answer = answers.find((a) => a.builder_field_id === questionId);
    return answer?.score || "0";
  };

  const formatScore = (scoreStr: string) => {
    const num = parseFloat(scoreStr);
    return Number.isInteger(num) ? num.toString() : scoreStr;
  };

  const isShortText = (type: string) => type === "shorttext";
  const isLongText = (type: string) => type === "longtext";
  const isNumber = (type: string) => type === "number";
  const isSingleOrMultiple = (type: string) => type === "single" || type === "multiple";

  return (
    <div className="max-w-6xl mx-auto px-6 py-6">
      {/* Quiz Title & Meta */}
      <div className="mb-8">
        <h2 className="text-xl font-semibold text-neutral1 mb-1">{quizTitle}</h2>
        <p className="text-sm text-neutral2">
          Terkumpul pada {formatDate(submittedAt)}
          {score !== undefined && totalPoints !== undefined && (
            <span className="ml-3 px-2 py-0.5 bg-green-100 text-green-700 rounded-full text-xs font-medium">
              {formatScore(score)} / {totalPoints} poin
            </span>
          )}
        </p>
      </div>

      {/* Results */}
      <div className="space-y-6">
        {questions.map((q, index) => {
          const studentAnswer = getAnswerForQuestion(q.id);
          const studentScore = getScoreForQuestion(q.id);

          return (
            <div key={q.id} className="bg-white rounded-xl border border-neutral4 p-6">
              {/* Question header */}
              <div className="flex items-baseline gap-2 mb-3">
                <span className="text-base font-medium text-neutral1">
                  {index + 1}. {q.content || "Pertanyaan"}
                </span>
                <span className="text-xs text-neutral3">· {formatScore(studentScore)} poin</span>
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
                            ? "border-blue-500 bg-blue-50"
                            : "border-neutral4"
                        }`}
                      >
                        <div
                          className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 ${
                            isCorrect
                              ? "bg-blue-500 text-white"
                              : isWrong
                              ? "bg-red-500 text-white"
                              : isCorrectOption
                              ? "bg-blue-500"
                              : "border-2 border-neutral4"
                          }`}
                        >
                          {isCorrect && (
                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                              <polyline points="20 6 9 17 4 12" />
                            </svg>
                          )}
                          {isCorrectOption && !isCorrect && (
                            <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="text-white">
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
                    return (
                      <div
                        key={opt.id}
                        className={`flex items-center gap-2 p-2 rounded-lg border ${
                          isCorrect
                            ? "border-blue-500 bg-blue-50"
                            : isWrong
                            ? "border-neutral4 bg-neutral5"
                            : isCorrectOption
                            ? "border-blue-500 bg-blue-50"
                            : "border-neutral4"
                        }`}
                      >
                        <div
                          className={`w-4 h-4 rounded flex items-center justify-center shrink-0 ${
                            isCorrect
                              ? "bg-blue-500 text-white"
                              : isWrong
                              ? "bg-red-500 text-white"
                              : isCorrectOption
                              ? "bg-blue-500"
                              : "border-2 border-neutral4"
                          }`}
                        >
                          {isCorrect && (
                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                              <polyline points="20 6 9 17 4 12" />
                            </svg>
                          )}
                          {isCorrectOption && !isCorrect && (
                            <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="text-white">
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

              {/* Short Text / Long Text / Number - needs manual grading */}
              {(isShortText(q.type) || isLongText(q.type) || isNumber(q.type)) && (
                <div className="space-y-3">
                  <div className="p-4 bg-neutral5 rounded-lg border border-neutral4">
                    <p className="text-sm text-neutral2 mb-1">Your Answer:</p>
                    <p className="text-base text-neutral1 font-medium">
                      {studentAnswer || "-"}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="text-yellow-600"
                    >
                      <circle cx="12" cy="12" r="10" />
                      <polyline points="12 6 12 12 16 14" />
                    </svg>
                    <span className="text-sm text-yellow-700 font-medium">
                      Menunggu dinilai oleh Asisten
                    </span>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}