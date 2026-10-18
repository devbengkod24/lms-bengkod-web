"use client";

import { useState, useEffect, useRef } from "react";
import ConfirmModal from "@/app/component/general/ConfirmModal";
import { autosaveQuizAnswers } from "@/app/api/kursus";
import Cookies from "js-cookie";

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
  onAnswersChange?: (answers: { builder_field_id: number; value_text: string }[]) => void;
  quizTitle?: string;
  // Prop untuk restore jawaban (dari restored_answers /start)
  initialAnswers?: { builder_field_id: number; value_text: string }[];
  // Prop untuk autosave (hanya aktif di Final Quiz bertimer)
  isTimedQuiz?: boolean;
  courseId?: number;
  quizType?: string;   // "section" | "sub-section" | "sub-sub-section"
  itemId?: number;
}

export default function QuizForm({
  questions,
  isAdminOrAsisten = false,
  onSubmit,
  onAnswersChange,
  quizTitle,
  initialAnswers,
  isTimedQuiz = false,
  courseId,
  quizType,
  itemId,
}: QuizFormProps) {
  // Inisialisasi answers dari initialAnswers (restore dari autosave sebelumnya)
  const buildInitialState = (): Record<number, string | string[]> => {
    if (!initialAnswers || initialAnswers.length === 0) return {};
    const result: Record<number, string | string[]> = {};
    const multipleIds = new Set(
      questions.filter((q) => q.type === "multiple").map((q) => q.id)
    );
    initialAnswers.forEach(({ builder_field_id, value_text }) => {
      if (multipleIds.has(builder_field_id) && typeof value_text === "string") {
        result[builder_field_id] = value_text
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
      } else {
        result[builder_field_id] = value_text;
      }
    });
    return result;
  };

  const [answers, setAnswers] = useState<Record<number, string | string[]>>(buildInitialState);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);
  // Ref untuk akses answers terbaru dari dalam interval tanpa stale closure
  const answersRef = useRef(answers);
  useEffect(() => {
    answersRef.current = answers;
  }, [answers]);

  const onAnswersChangeRef = useRef(onAnswersChange);
  useEffect(() => {
    onAnswersChangeRef.current = onAnswersChange;
  }, [onAnswersChange]);
  useEffect(() => {
    const formatted = Object.entries(answers).map(([qId, value]) => ({
      builder_field_id: Number(qId),
      value_text: Array.isArray(value) ? value.join(", ") : value,
    }));
    onAnswersChangeRef.current?.(formatted);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [answers]);

  // ── Autosave interval (hanya untuk Final Quiz bertimer, bukan admin/asisten) ──
  useEffect(() => {
    if (!isTimedQuiz || isAdminOrAsisten || !courseId || !quizType || !itemId) return;

    const interval = setInterval(async () => {
      const currentAnswers = answersRef.current;
      const formatted = Object.entries(currentAnswers).map(([qId, value]) => ({
        field_id: Number(qId),
        value: Array.isArray(value) ? value.join(", ") : value,
      }));
      if (formatted.length === 0) return;

      const classroomId = Number(Cookies.get("current_classroom_id") ?? 0);
      try {
        await autosaveQuizAnswers(courseId, quizType, itemId, formatted, classroomId);
      } catch (err: any) {
        // 403 = waktu habis, hentikan autosave
        if (err?.status === 403) {
          clearInterval(interval);
        }
        // Error lain: silent fail, coba lagi di interval berikutnya
      }
    }, 30_000); // 30 detik

    return () => clearInterval(interval);
  }, [isTimedQuiz, isAdminOrAsisten, courseId, quizType, itemId]);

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
      const raw = prev[questionId];
      const current: string[] = Array.isArray(raw)
        ? raw
        : typeof raw === "string" && raw
          ? raw.split(",").map((s) => s.trim()).filter(Boolean)
          : [];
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

  if (!questions || questions.length === 0) {
    return (
      <div className="w-full">
        <div className="min-h-[200px] flex flex-col items-center justify-center text-center px-4">
          <svg className="w-12 h-12 text-neutral3 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5.586a1 1 0 0 1 .707.293l5.414 5.414a1 1 0 0 1 .293.707V19a2 2 0 0 1-2 2z" />
          </svg>
          <p className="text-sm font-medium text-neutral2">Materi belum tersedia</p>
          <p className="text-xs text-neutral3 mt-1">Konten untuk quiz ini belum ditambahkan.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* Questions */}
      <div className="space-y-6">
        {questions.map((q, index) => (
          <div key={q.id} className="bg-white rounded-xl shadow-sm border border-neutral4 p-6 flex flex-col">
            {/* Card Header (Points Badge only) */}
            <div className="flex items-center justify-end mb-3">
              <div className="px-3 py-1 bg-[#E8F0FE] text-[#1A73E8] text-xs font-semibold rounded-full">
                {q.points} poin
              </div>
            </div>

            {/* Question Content (number inline with question) */}
            <div className="text-sm font-semibold text-[#0F172A] mb-4 leading-relaxed flex gap-1.5">
              <span>{index + 1}.</span>
              <span>{q.content || "Pertanyaan"}</span>
            </div>

            {/* Question type: Single Choice */}
            {q.type === "single" && q.options && (
              <div className={isAdminOrAsisten ? "space-y-3 mb-2" : "space-y-2 mb-2"}>
                {q.options.map((opt) => {
                  const isSelected = answers[q.id] === opt.label;
                  const isCorrect = isAdminOrAsisten && opt.is_correct === true;
                  
                  if (isAdminOrAsisten) {
                    return (
                      <label
                        key={opt.id}
                        className={`flex items-center gap-2.5 py-1.5 text-sm ${
                          isCorrect ? "text-[#1A73E8] font-semibold" : "text-[#475569]"
                        }`}
                      >
                        <input
                          type="radio"
                          checked={isCorrect}
                          disabled
                          className="w-4 h-4 text-[#1A73E8]"
                        />
                        <span>{opt.label}</span>
                      </label>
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
                  const rawSelected = answers[q.id];
                  const selectedOptions: string[] = Array.isArray(rawSelected)
                    ? rawSelected
                    : typeof rawSelected === "string" && rawSelected
                      ? rawSelected.split(",").map((s) => s.trim()).filter(Boolean)
                      : [];
                  const isSelected = selectedOptions.includes(opt.label);
                  const isCorrect = isAdminOrAsisten && opt.is_correct === true;
                  
                  if (isAdminOrAsisten) {
                    return (
                      <label
                        key={opt.id}
                        className={`flex items-center gap-2.5 py-1.5 text-sm ${
                          isCorrect ? "text-[#1A73E8] font-semibold" : "text-[#475569]"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isCorrect}
                          disabled
                          className="w-4 h-4 text-[#1A73E8] rounded"
                        />
                        <span>{opt.label}</span>
                      </label>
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