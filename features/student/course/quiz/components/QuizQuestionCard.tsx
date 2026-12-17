"use client";

import type { QuizQuestion } from "../types/quiz";

interface Props {
  question: QuizQuestion;
  index: number;
  answer?: string | string[];
  isAdminOrAsisten: boolean;
  studentTheme: boolean;
  handleSingleChoice: (id: number, option: string) => void;
  handleMultipleChoice: (id: number, option: string, checked: boolean) => void;
  handleTextAnswer: (id: number, value: string) => void;
}

export function QuizQuestionCard({ question: q, index, answer, isAdminOrAsisten, studentTheme, handleSingleChoice, handleMultipleChoice, handleTextAnswer }: Props) {
  return (
  <div className={studentTheme ? "flex flex-col rounded-xl border border-line bg-surface p-4 sm:p-5" : "bg-white rounded-xl shadow-sm border border-neutral4 p-6 flex flex-col"}>
    {/* Card Header (Points Badge only) */}
    <div className="flex items-center justify-end mb-3">
      <div className={studentTheme ? "rounded-md bg-navy50 px-3 py-1 text-xs font-semibold text-navy800" : "px-3 py-1 bg-[#E8F0FE] text-[#1A73E8] text-xs font-semibold rounded-full"}>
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
          const isSelected = answer === opt.label;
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
          const selected = answer;
          const selectedOptions = Array.isArray(selected) ? selected : [];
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
          value={isAdminOrAsisten ? (q.correct_answer_text || "") : ((answer as string) || "")}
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
          value={(answer as string) || ""}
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
          value={isAdminOrAsisten ? (q.correct_answer_text || "") : ((answer as string) || "")}
          readOnly={isAdminOrAsisten}
          onChange={(e) => !isAdminOrAsisten && handleTextAnswer(q.id, e.target.value)}
          className={`w-full border rounded-lg px-4 py-2.5 text-sm outline-none transition-colors ${isAdminOrAsisten ? "border-blue-500 bg-blue-50 cursor-default" : "border-neutral4 focus:border-primary1"}`}
        />
      </div>
    )}
  </div>
  );
}
