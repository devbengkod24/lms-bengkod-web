import type { DraggableProvidedDragHandleProps } from "@hello-pangea/dnd";
import { RiDeleteBinLine, RiDraggable } from "@remixicon/react";
import { FIELD_TYPE_LABELS } from "@/app/api/admin/course";
import { ChoiceOptions } from "./ChoiceOptions";
import type { QuizQuestion } from "./quizModel";
import { field, iconButton } from "./quizStyles";

const hints: Partial<Record<QuizQuestion["type"], string>> = {
  single: "Pilih satu kunci jawaban",
  multiple: "Pilih semua jawaban yang benar",
  shorttext: "Isi jawaban yang benar",
  number: "Isi angka yang benar",
  longtext: "Tanpa kunci jawaban",
};

interface QuestionCardProps {
  question: QuizQuestion;
  number: number;
  active: boolean;
  dragging: boolean;
  dragHandleProps: DraggableProvidedDragHandleProps | null;
  onChange: (question: QuizQuestion) => void;
  onDelete: () => void;
  onFocus: () => void;
}

export function QuestionCard({ question, number, active, dragging, dragHandleProps, onChange, onDelete, onFocus }: QuestionCardProps) {
  const label = FIELD_TYPE_LABELS[question.type] ?? question.type;
  const textAnswer = question.type === "shorttext" || question.type === "number";

  return (
    <article id={`soal-${question.id}`} aria-label={`Soal ${number}`} onFocusCapture={onFocus}
      className={`rounded-xl border bg-white p-4 ${active ? "border-navy800 ring-1 ring-navy800" : "border-line"} ${dragging ? "shadow-lg" : ""}`}>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <span {...dragHandleProps} aria-label={`Seret soal ${number}`}
          className="grid size-8 cursor-grab place-items-center rounded-lg text-slate-400 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy700">
          <RiDraggable size={16} aria-hidden />
        </span>
        <span className="inline-flex h-6 items-center rounded-md bg-navy50 px-2 text-xs font-bold text-navy800">#{number}</span>
        <span className="inline-flex h-6 items-center rounded-md border border-line bg-slate-50 px-2 text-xs text-text">{label}</span>
        {hints[question.type] && <span className="text-xs text-slate-500">{hints[question.type]}</span>}
        <div className="ml-auto flex items-center gap-2">
          <label className="inline-flex h-8 items-center gap-2 rounded-lg border border-line px-2 text-xs text-slate-500">
            Poin
            <input type="number" min={0} value={question.points} onChange={(event) => onChange({ ...question, points: parseInt(event.target.value) || 0 })}
              className="w-10 bg-transparent text-right text-sm font-semibold text-ink focus:outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none" />
          </label>
          <button type="button" onClick={onDelete} aria-label={`Hapus soal ${number}`} className={`${iconButton} text-red-600 hover:bg-red-50`}>
            <RiDeleteBinLine size={16} aria-hidden />
          </button>
        </div>
      </div>
      <textarea value={question.question} rows={2} aria-label={`Pertanyaan soal ${number}`} placeholder="Ketik pertanyaan di sini..."
        onChange={(event) => onChange({ ...question, question: event.target.value })}
        className={`${field} mb-3 h-auto resize-y bg-slate-50 py-2.5`} />
      {(question.type === "single" || question.type === "multiple") && <ChoiceOptions question={question} number={number} onChange={onChange} />}
      {textAnswer && (
        <input type={question.type === "number" ? "number" : "text"} aria-label={`Jawaban benar soal ${number}`}
          value={(question.correctAnswer as string) || ""} onChange={(event) => onChange({ ...question, correctAnswer: event.target.value })}
          placeholder={question.type === "number" ? "Ketik jawaban angka" : "Ketik jawaban benar"}
          className={`${field} border-green-200 bg-green-50`} />
      )}
    </article>
  );
}
