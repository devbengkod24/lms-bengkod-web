import { RiAddLine, RiCheckLine, RiCloseLine } from "@remixicon/react";
import { addOption, isCorrectOption, MIN_OPTIONS, removeOption, toggleCorrect, type QuizQuestion } from "./quizModel";
import { focusRing, iconButton } from "./quizStyles";

interface ChoiceOptionsProps {
  question: QuizQuestion;
  number: number;
  onChange: (question: QuizQuestion) => void;
}

export function ChoiceOptions({ question, number, onChange }: ChoiceOptionsProps) {
  const multiple = question.type === "multiple";
  const options = question.options || [];
  const canRemove = options.length > MIN_OPTIONS;

  const rename = (index: number, text: string) => {
    const next = [...options];
    next[index] = { ...next[index], text };
    onChange({ ...question, options: next });
  };

  return (
    <div className="space-y-2">
      {options.map((option, index) => {
        const correct = isCorrectOption(question, option.id);
        const name = option.text || `Opsi ${index + 1}`;
        return (
          <div key={option.id}
            className={`flex min-h-11 items-center gap-3 rounded-lg border px-3 ${correct ? "border-green-200 bg-green-50" : "border-line bg-white"}`}>
            <button type="button" aria-pressed={correct} aria-label={`Jadikan kunci jawaban: ${name}`} onClick={() => onChange(toggleCorrect(question, option.id))}
              className={`grid size-5 shrink-0 cursor-pointer place-items-center border-2 ${multiple ? "rounded" : "rounded-full"} ${focusRing} ${
                correct ? "border-success bg-success text-white" : "border-lineStrong bg-white hover:border-navy700"}`}>
              {correct && (multiple ? <RiCheckLine size={14} aria-hidden /> : <span className="size-2 rounded-full bg-white" />)}
            </button>
            <input value={option.text} onChange={(event) => rename(index, event.target.value)} aria-label={`Opsi ${index + 1} soal ${number}`}
              className="h-10 min-w-0 flex-1 bg-transparent text-sm text-ink focus:outline-none" />
            {correct && <span className="shrink-0 text-xs font-medium text-success">Kunci jawaban</span>}
            <button type="button" disabled={!canRemove} aria-label={`Hapus opsi ${name}`} onClick={() => onChange(removeOption(question, index))}
              className={`${iconButton} text-slate-500 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent`}>
              <RiCloseLine size={16} aria-hidden />
            </button>
          </div>
        );
      })}
      <button type="button" onClick={() => onChange(addOption(question))}
        className={`inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg px-2 text-[13px] font-medium text-navy800 hover:bg-navy50 ${focusRing}`}>
        <RiAddLine size={16} aria-hidden />
        Tambah opsi
      </button>
    </div>
  );
}
