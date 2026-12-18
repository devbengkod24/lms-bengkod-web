import type { Dispatch, SetStateAction } from "react";
import type { QuizConfig } from "./quizModel";
import { card, field, fieldLabel } from "./quizStyles";

interface QuizSettingsCardProps {
  title: string;
  onTitleChange: (title: string) => void;
  config: QuizConfig;
  setConfig: Dispatch<SetStateAction<QuizConfig>>;
  isSectionLevel: boolean;
}

type NumberFieldProps = { id: string; label: string; value: number | null; min: number; max?: number; placeholder: string; suffix: string; onChange: (value: number | null) => void };

function NumberField({ id, label, value, min, max, placeholder, suffix, onChange }: NumberFieldProps) {
  return (
    <div>
      <label htmlFor={id} className={fieldLabel}>{label}</label>
      <div className="relative">
        <input id={id} type="number" inputMode="numeric" min={min} max={max} value={value ?? ""} placeholder={placeholder}
          onChange={(event) => onChange(event.target.value ? Number(event.target.value) : null)}
          className={`${field} pr-16 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none`} />
        {value !== null && <span aria-hidden className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-500">{suffix}</span>}
      </div>
    </div>
  );
}

export function QuizSettingsCard({ title, onTitleChange, config, setConfig, isSectionLevel }: QuizSettingsCardProps) {
  const update = (key: keyof QuizConfig) => (value: number | null) => setConfig((current) => ({ ...current, [key]: value }));

  return (
    <section aria-label="Pengaturan kuis" className={`${card} p-5`}>
      <div className={`grid gap-4 ${isSectionLevel ? "md:grid-cols-2 xl:grid-cols-[1.6fr_1fr_1fr_1fr]" : ""}`}>
        <div>
          <label htmlFor="quiz-title" className={fieldLabel}>Judul kuis *</label>
          <input id="quiz-title" required maxLength={255} value={title} onChange={(event) => onTitleChange(event.target.value)}
            placeholder="Contoh: Kuis HTML Dasar" className={field} />
        </div>
        {isSectionLevel && (
          <>
            <NumberField id="quiz-duration" label="Durasi pengerjaan" value={config.duration_minutes} min={1}
              placeholder="Tanpa batas waktu" suffix="menit" onChange={update("duration_minutes")} />
            <NumberField id="quiz-attempts" label="Maksimal percobaan" value={config.max_attempts} min={1}
              placeholder="Tak terbatas" suffix="kali" onChange={update("max_attempts")} />
            <NumberField id="quiz-passing" label="Nilai lulus (KKM)" value={config.passing_grade} min={0} max={100}
              placeholder="Contoh: 70" suffix="/ 100" onChange={update("passing_grade")} />
          </>
        )}
      </div>
    </section>
  );
}
