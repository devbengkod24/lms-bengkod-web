"use client";

import { useState, useEffect, useRef } from "react";
import ConfirmModal from "@/features/shared/components/ConfirmModal";
import { autosaveQuizAnswers } from "./services/courseQuiz";
import { restoreMultipleAnswer, SubmitAnswer, toSubmitAnswers } from "@/app/lib/quiz";
import { useKursusContext } from "@/features/shared/kursus/KursusContext";

import type { QuizQuestion, QuizFormProps } from "./types/quiz";
import { QuizQuestionCard } from "./components/QuizQuestionCard";

export default function QuizForm({
  questions,
  studentTheme = false,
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
  const { activeClassroomId } = useKursusContext();
  // Inisialisasi answers dari initialAnswers (restore dari autosave sebelumnya)
  const buildInitialState = (): Record<number, string | string[]> => {
    if (!initialAnswers || initialAnswers.length === 0) return {};
    const result: Record<number, string | string[]> = {};
    initialAnswers.forEach((answer) => {
      const question = questions.find((q) => q.id === answer.builder_field_id);
      result[answer.builder_field_id] =
        question?.type === "multiple"
          ? restoreMultipleAnswer(answer, question.options ?? [])
          : answer.value_text;
    });
    return result;
  };

  const [answers, setAnswers] = useState<Record<number, string | string[]>>(buildInitialState);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);
  // Ref untuk akses answers terbaru dari dalam interval tanpa stale closure
  const answersRef = useRef(answers);
  const questionsRef = useRef(questions);
  useEffect(() => {
    answersRef.current = answers;
    questionsRef.current = questions;
    onAnswersChange?.(toSubmitAnswers(answers, questions));
  }, [answers, questions, onAnswersChange]);

  // ── Autosave interval (hanya untuk Final Quiz bertimer, bukan admin/asisten) ──
  useEffect(() => {
    if (!isTimedQuiz || isAdminOrAsisten || !courseId || !quizType || !itemId || activeClassroomId === null) return;

    const interval = setInterval(async () => {
      const formatted = toSubmitAnswers(answersRef.current, questionsRef.current).map((a) => ({
        field_id: a.builder_field_id,
        value: a.value_text,
        selected_options: a.selected_options,
      }));
      if (formatted.length === 0) return;

      try {
        await autosaveQuizAnswers(courseId, quizType, itemId, formatted, activeClassroomId);
      } catch (err: any) {
        // 403 = waktu habis, hentikan autosave
        if (err?.status === 403) {
          clearInterval(interval);
        }
        // Error lain: silent fail, coba lagi di interval berikutnya
      }
    }, 30_000); // 30 detik

    return () => clearInterval(interval);
  }, [isTimedQuiz, isAdminOrAsisten, courseId, quizType, itemId, activeClassroomId]);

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
      const value = prev[questionId];
      const current = Array.isArray(value) ? value : [];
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
    await onSubmit(toSubmitAnswers(answers, questions));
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
      {studentTheme && <p className="mb-4 rounded-lg border border-line bg-canvas px-3 py-2 text-sm font-medium text-navy800">
        Terjawab {questions.length - unansweredQuestions.length} dari {questions.length} soal
      </p>}
      <div className="space-y-6">
        {questions.map((q, index) => (
          <QuizQuestionCard key={q.id} question={q} index={index} answer={answers[q.id]} isAdminOrAsisten={isAdminOrAsisten}
            studentTheme={studentTheme} handleSingleChoice={handleSingleChoice} handleMultipleChoice={handleMultipleChoice} handleTextAnswer={handleTextAnswer} />
        ))}
      </div>

      {/* Submit Button - only show for student */}
      {!isAdminOrAsisten && (
        <div className="mt-8 flex justify-end">
          <button
            onClick={handleSubmitClick}
            disabled={isSubmitting}
            className={`h-[41px] min-w-[135px] rounded-xl px-4 font-medium transition-colors text-sm ${isSubmitting
              ? "bg-neutral4 text-neutral2 cursor-not-allowed"
              : "bg-navy800 hover:bg-navy700 text-white"
              }`}
          >
            {isSubmitting ? "Mengirim..." : "Submit Kuis"}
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
