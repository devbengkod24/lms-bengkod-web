"use client";

import { useState } from "react";

interface QuizOption {
  id: number;
  label: string;
  sort_order: number;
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

interface QuizFormProps {
  questions: QuizQuestion[];
  isAdminOrAsisten?: boolean;
  onSubmit: (answers: { builder_field_id: number; value_text: string }[]) => void;
  quizTitle?: string;
}

export default function QuizForm({ questions, isAdminOrAsisten = false, onSubmit, quizTitle }: QuizFormProps) {
  const [answers, setAnswers] = useState<Record<number, string | string[]>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showUnansweredModal, setShowUnansweredModal] = useState(false);

  const isQuestionAnswered = (q: QuizQuestion) => {                        // ← tambahan baru
    const value = answers[q.id];
    if (Array.isArray(value)) return value.length > 0;
    return typeof value === "string" && value.trim() !== "";
  };

  const unansweredQuestions = questions.filter((q) => !isQuestionAnswered(q));

  const handleSingleChoice = (questionId: number, optionLabel: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: optionLabel }));
  };

  const handleMultipleChoice = (questionId: number, optionLabel: string, checked: boolean) => {
    setAnswers((prev) => {
      const current = (prev[questionId] as string[]) || [];
      if (checked) {
        return { ...prev, [questionId]: [...current, optionLabel] };
      } else {
        return { ...prev, [questionId]: current.filter((o) => o !== optionLabel) };
      }
    });
  };

  const handleTextAnswer = (questionId: number, value: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
  };

  const handleSubmitClick = () => {
    if (unansweredQuestions.length > 0) {
      setShowUnansweredModal(true);
      return;
    }
    doSubmit();
  };

  const doSubmit = async () => {
    setIsSubmitting(true);
    const formattedAnswers = Object.entries(answers).map(([questionId, value]) => ({
      builder_field_id: Number(questionId),
      value_text: Array.isArray(value) ? value.join(", ") : value,
    }));
    await onSubmit(formattedAnswers);
    setIsSubmitting(false);
  };

  const answeredCount = Object.keys(answers).length;
  const totalQuestions = questions.length;

  return (
    <div className="max-w-6xl mx-auto px-6 py-6">
      {/* Quiz Title */}
      {quizTitle && (
        <h2 className="text-xl font-semibold text-neutral1 mb-6">{quizTitle}</h2>
      )}
      {/* Questions */}
      <div className="space-y-6">
        {questions.map((q, index) => (
          <div key={q.id} className="bg-white rounded-xl p-2">
            {/* Question header */}
            <div className="flex items-baseline gap-2 mb-3">
              <span className="text-base font-medium text-neutral1">
                {index + 1}. {q.content || "Pertanyaan"}
              </span>
              <span className="text-xs text-neutral3">· {q.points} poin</span>
            </div>

            {/* Question type: Single Choice */}
            {q.type === "single" && q.options && (
              <div className="space-y-1">
                {q.options.map((opt) => {
                  const isSelected = answers[q.id] === opt.label;
                  const isCorrect = isAdminOrAsisten && opt.is_correct === true;
                  return (
                    <label
                      key={opt.id}
                      onClick={isCorrect ? (e) => e.preventDefault() : undefined}
                      className={`flex items-center gap-2 p-2 rounded-lg border transition-colors ${isCorrect ? "border-blue-500 bg-blue-50" : isSelected ? "border-primary1 bg-primary1/5" : "border-neutral4 hover:border-primary1/50"}`}
                    >
                      <input
                        type="radio"
                        name={`question-${q.id}`}
                        checked={isCorrect || isSelected}
                        onChange={() => !isCorrect && handleSingleChoice(q.id, opt.label)}
                        className="w-4 h-4 text-primary1"
                      />
                      <span className={`text-sm ${isCorrect ? "text-neutral1 font-medium" : "text-neutral1"}`}>{opt.label}</span>
                      {isCorrect && (
                        <span className="ml-auto text-xs text-blue-600 font-medium">Jawaban Benar</span>
                      )}
                    </label>
                  );
                })}
              </div>
            )}

            {/* Question type: Multiple Choice */}
            {q.type === "multiple" && q.options && (
              <div className="space-y-1">
                {q.options.map((opt) => {
                  const selectedOptions = (answers[q.id] as string[]) || [];
                  const isSelected = selectedOptions.includes(opt.label);
                  const isCorrect = isAdminOrAsisten && opt.is_correct === true;
                  return (
                    <label
                      key={opt.id}
                      onClick={isCorrect ? (e) => e.preventDefault() : undefined}
                      className={`flex items-center gap-2 p-2 rounded-lg border transition-colors ${isCorrect ? "border-blue-500 bg-blue-50" : isSelected ? "border-primary1 bg-primary1/5" : "border-neutral4 hover:border-primary1/50"}`}
                    >
                      <input
                        type="checkbox"
                        checked={isCorrect || isSelected}
                        onChange={() => !isCorrect && handleMultipleChoice(q.id, opt.label, !isSelected)}
                        className="w-4 h-4 text-primary1 rounded"
                      />
                      <span className={`text-sm ${isCorrect ? "text-neutral1 font-medium" : "text-neutral1"}`}>{opt.label}</span>
                      {isCorrect && (
                        <span className="ml-auto text-xs text-blue-600 font-medium">Jawaban Benar</span>
                      )}
                    </label>
                  );
                })}
              </div>
            )}

            {/* Question type: Short Text */}
            {q.type === "shorttext" && (
              <input
                type="text"
                placeholder="Ketik jawaban singkat..."
                value={isAdminOrAsisten ? (q.correct_answer_text || "") : ((answers[q.id] as string) || "")}
                readOnly={isAdminOrAsisten}
                onChange={(e) => !isAdminOrAsisten && handleTextAnswer(q.id, e.target.value)}
                className={`w-full border rounded-lg px-4 py-3 text-base outline-none transition-colors ${isAdminOrAsisten ? "border-blue-500 bg-blue-50 cursor-default" : "border-neutral4 focus:border-primary1"}`}
              />
            )}

            {/* Question type: Long Text */}
            {q.type === "longtext" && (
              <textarea
                placeholder={isAdminOrAsisten ? "Tidak ada kunci jawaban — penilaian manual" : "Ketik jawaban panjang..."}
                rows={4}
                value={(answers[q.id] as string) || ""}
                readOnly={isAdminOrAsisten}
                disabled={isAdminOrAsisten}
                onChange={(e) => !isAdminOrAsisten && handleTextAnswer(q.id, e.target.value)}
                className={`w-full border rounded-lg px-4 py-3 text-base outline-none transition-colors resize-none ${isAdminOrAsisten
                  ? "border-neutral4 bg-neutral5 text-neutral3 cursor-not-allowed"
                  : "border-neutral4 focus:border-primary1"
                  }`}
              />
            )}

            {/* Question type: Number */}
            {q.type === "number" && (
              <input
                type="number"
                placeholder="0"
                value={isAdminOrAsisten ? (q.correct_answer_text || "") : ((answers[q.id] as string) || "")}
                readOnly={isAdminOrAsisten}
                onChange={(e) => !isAdminOrAsisten && handleTextAnswer(q.id, e.target.value)}
                className={`w-full border rounded-lg px-4 py-3 text-base outline-none transition-colors ${isAdminOrAsisten ? "border-blue-500 bg-blue-50 cursor-default" : "border-neutral4 focus:border-primary1"}`}
              />
            )}
          </div>
        ))}
      </div>

      {/* Submit Button - only show for student */}
      {!isAdminOrAsisten && (
        <div className="mt-8 flex justify-end">
          <button
            onClick={handleSubmitClick}
            disabled={isSubmitting}
            className={`px-6 py-2 rounded-lg font-medium transition-colors text-sm ${isSubmitting
              ? "bg-neutral4 text-neutral2 cursor-not-allowed"
              : "bg-primary1 hover:bg-primary2 text-white"
              }`}
          >
            {isSubmitting ? "Mengirim..." : "Submit Jawaban"}
          </button>
        </div>
      )}

      {showUnansweredModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-xl p-5 max-w-sm w-full">
            <h3 className="font-semibold text-neutral1 mb-2">Yakin ingin submit jawaban?</h3>
            <p className="text-sm text-neutral2 mb-4">
              Masih ada {unansweredQuestions.length} dari {totalQuestions} soal yang belum terjawab.
            </p>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowUnansweredModal(false)}
                className="px-4 py-2 text-sm font-medium text-neutral2 hover:bg-neutral5 rounded-lg"
              >
                Periksa Lagi
              </button>
              <button
                onClick={() => {
                  setShowUnansweredModal(false);
                  doSubmit();
                }}
                className="px-4 py-2 text-sm font-medium text-white bg-primary1 hover:bg-primary2 rounded-lg"
              >
                Ya, Submit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}