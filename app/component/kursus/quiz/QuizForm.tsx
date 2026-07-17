"use client";

import { useState } from "react";
import ConfirmModal from "@/app/component/general/ConfirmModal";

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
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);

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
    setShowSubmitConfirm(true);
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
    <div className="w-full">
      {/* Quiz Title */}
      {quizTitle && (
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-3">
            <span className="px-2.5 py-0.5 bg-[#E8F0FE] text-[#1A73E8] text-[10px] font-bold tracking-wider rounded uppercase">
              QUIZ
            </span>
          </div>
          <h2 className="text-2xl font-bold text-[#0F172A]">{quizTitle}</h2>
        </div>
      )}
      {/* Questions */}
      <div className="space-y-6">
        {questions.map((q, index) => (
          <div key={q.id} className="bg-white rounded-xl shadow-sm border border-neutral4 p-6 flex flex-col">
            {/* Card Header (Index & Points Badge) */}
            <div className="flex items-center justify-between mb-3">
              <div className="text-sm font-bold text-[#0F172A]">
                {index + 1}.
              </div>
              <div className="px-3 py-1 bg-[#E8F0FE] text-[#1A73E8] text-xs font-semibold rounded-full">
                {q.points} poin
              </div>
            </div>
            
            {/* Question Content */}
            <div className="text-sm font-semibold text-[#0F172A] mb-4 leading-relaxed">
              {q.content || "Pertanyaan"}
            </div>

            {/* Question type: Single Choice */}
            {q.type === "single" && q.options && (
              <div className={isAdminOrAsisten ? "space-y-3 mb-2" : "space-y-2 mb-2"}>
                {q.options.map((opt) => {
                  const isSelected = answers[q.id] === opt.label;
                  const isCorrect = isAdminOrAsisten && opt.is_correct === true;
                  
                  if (isAdminOrAsisten) {
                    return (
                      <div
                        key={opt.id}
                        className={`flex items-center gap-2.5 p-3 rounded-lg border text-sm transition-colors ${
                          isCorrect ? "border-[#1A73E8] bg-[#EEF3FF] text-[#1A73E8] font-semibold" : "border-neutral4 text-[#475569]"
                        }`}
                      >
                        <input
                          type="radio"
                          checked={isCorrect}
                          disabled
                          className="w-4 h-4 text-[#1A73E8]"
                        />
                        <span>{opt.label}</span>
                        {isCorrect && (
                          <span className="ml-auto text-xs text-[#1A73E8] font-bold">Jawaban Benar</span>
                        )}
                      </div>
                    );
                  }

                  return (
                    <label
                      key={opt.id}
                      className={`flex items-start gap-2.5 py-1.5 cursor-pointer text-sm text-[#475569] hover:text-[#1A73E8] transition-colors`}
                    >
                      <input
                        type="radio"
                        name={`question-${q.id}`}
                        checked={isSelected}
                        onChange={() => handleSingleChoice(q.id, opt.label)}
                        className="w-4 h-4 mt-0.5 text-[#1A73E8] border-gray-300 focus:ring-[#1A73E8]"
                      />
                      <span className={`${isSelected ? "text-[#1A73E8] font-semibold" : ""}`}>
                        {opt.label}
                      </span>
                    </label>
                  );
                })}
              </div>
            )}

            {/* Question type: Multiple Choice */}
            {q.type === "multiple" && q.options && (
              <div className={isAdminOrAsisten ? "space-y-3 mb-2" : "space-y-2 mb-2"}>
                {q.options.map((opt) => {
                  const selectedOptions = (answers[q.id] as string[]) || [];
                  const isSelected = selectedOptions.includes(opt.label);
                  const isCorrect = isAdminOrAsisten && opt.is_correct === true;
                  
                  if (isAdminOrAsisten) {
                    return (
                      <div
                        key={opt.id}
                        className={`flex items-center gap-2.5 p-3 rounded-lg border text-sm transition-colors ${
                          isCorrect ? "border-[#1A73E8] bg-[#EEF3FF] text-[#1A73E8] font-semibold" : "border-neutral4 text-[#475569]"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isCorrect}
                          disabled
                          className="w-4 h-4 text-[#1A73E8] rounded"
                        />
                        <span>{opt.label}</span>
                        {isCorrect && (
                          <span className="ml-auto text-xs text-[#1A73E8] font-bold">Jawaban Benar</span>
                        )}
                      </div>
                    );
                  }

                  return (
                    <label
                      key={opt.id}
                      className={`flex items-start gap-2.5 py-1.5 cursor-pointer text-sm text-[#475569] hover:text-[#1A73E8] transition-colors`}
                    >
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => handleMultipleChoice(q.id, opt.label, !isSelected)}
                        className="w-4 h-4 mt-0.5 text-[#1A73E8] border-gray-300 focus:ring-[#1A73E8] rounded"
                      />
                      <span className={`${isSelected ? "text-[#1A73E8] font-semibold" : ""}`}>
                        {opt.label}
                      </span>
                    </label>
                  );
                })}
              </div>
            )}

            {/* Question type: Short Text */}
            {q.type === "shorttext" && (
              <div className="mb-2">
                <input
                  type="text"
                  placeholder="Ketik jawaban singkat..."
                  value={isAdminOrAsisten ? (q.correct_answer_text || "") : ((answers[q.id] as string) || "")}
                  readOnly={isAdminOrAsisten}
                  onChange={(e) => !isAdminOrAsisten && handleTextAnswer(q.id, e.target.value)}
                  className={`w-full border rounded-lg px-4 py-2.5 text-sm outline-none transition-colors ${isAdminOrAsisten ? "border-blue-500 bg-blue-50 cursor-default" : "border-neutral4 focus:border-primary1"}`}
                />
              </div>
            )}

            {/* Question type: Long Text */}
            {q.type === "longtext" && (
              <div className="mb-2">
                <textarea
                  placeholder={isAdminOrAsisten ? "Tidak ada kunci jawaban — penilaian manual" : "Ketik jawaban panjang..."}
                  rows={4}
                  value={(answers[q.id] as string) || ""}
                  readOnly={isAdminOrAsisten}
                  disabled={isAdminOrAsisten}
                  onChange={(e) => !isAdminOrAsisten && handleTextAnswer(q.id, e.target.value)}
                  className={`w-full border rounded-lg px-4 py-2.5 text-sm outline-none transition-colors resize-none ${isAdminOrAsisten
                    ? "border-neutral4 bg-neutral5 text-neutral3 cursor-not-allowed"
                    : "border-neutral4 focus:border-primary1"
                    }`}
                />
              </div>
            )}

            {/* Question type: Number */}
            {q.type === "number" && (
              <div className="mb-2">
                <input
                  type="number"
                  placeholder="0"
                  value={isAdminOrAsisten ? (q.correct_answer_text || "") : ((answers[q.id] as string) || "")}
                  readOnly={isAdminOrAsisten}
                  onChange={(e) => !isAdminOrAsisten && handleTextAnswer(q.id, e.target.value)}
                  className={`w-full border rounded-lg px-4 py-2.5 text-sm outline-none transition-colors ${isAdminOrAsisten ? "border-blue-500 bg-blue-50 cursor-default" : "border-neutral4 focus:border-primary1"}`}
                />
              </div>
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

      <ConfirmModal
        isOpen={showSubmitConfirm}
        onClose={() => setShowSubmitConfirm(false)}
        title="Konfirmasi Pengiriman"
        message={
          unansweredQuestions.length > 0
            ? `Masih ada ${unansweredQuestions.length} dari ${totalQuestions} soal yang belum terjawab.`
            : "Apakah Anda yakin ingin mengirim jawaban kuis ini?"
        }
        subMessage={
          unansweredQuestions.length > 0
            ? "Apakah Anda yakin ingin mengirim jawaban sekarang?"
            : "Pastikan semua jawaban Anda sudah benar."
        }
        cancelText="Periksa Lagi"
        confirmText="Ya, Kirim Sekarang"
        isLoading={isSubmitting}
        onConfirm={async () => {
          setShowSubmitConfirm(false);
          await doSubmit();
        }}
      />
    </div>
  );
}