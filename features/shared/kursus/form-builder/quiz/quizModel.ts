import type { FieldType } from "@/app/api/admin/course";

export type QuestionType = FieldType;

export interface QuestionOption {
  id: string;
  text: string;
}

export interface QuizQuestion {
  id: string;
  builder_field_id?: number | null;
  type: QuestionType;
  question: string;
  options?: QuestionOption[];
  correctAnswer?: string | string[];
  points: number;
}

export type QuizConfig = { max_attempts: number | null; duration_minutes: number | null; passing_grade: number | null };

export const emptyQuizConfig: QuizConfig = { max_attempts: null, duration_minutes: null, passing_grade: null };

type ApiOption = { label?: string | null; is_correct?: boolean | null };
export type ApiField = {
  id?: number | null;
  type: string;
  content?: string | null;
  points?: number | null;
  options?: ApiOption[] | null;
  correct_answer_text?: string | null;
};
export type QuizDetail = { builder_fields?: ApiField[]; title?: string; configuration?: Partial<QuizConfig> | null };

type MapOptions = { defaultPoints: number; withFieldId: boolean; withCorrect: boolean };

const isChoice = (type: string) => type === "single" || type === "multiple";
const isTextAnswer = (type: string) => type === "shorttext" || type === "number";

export function fieldsToQuestions(fields: ApiField[], { defaultPoints, withFieldId, withCorrect }: MapOptions, now = Date.now()): QuizQuestion[] {
  return fields.map((field, idx) => {
    const choice = isChoice(field.type);
    const options = choice
      ? (field.options || []).map((opt, optIdx) => ({ id: `opt_${now}_${idx}_${optIdx}`, text: opt.label || "" }))
      : undefined;
    const question: QuizQuestion = {
      id: `q_${now}_${idx}`,
      type: field.type as QuestionType,
      question: field.content || "",
      options,
      points: field.points || defaultPoints,
    };
    if (withFieldId) question.builder_field_id = field.id || null;
    if (withCorrect) {
      const correctLabels = choice ? (field.options || []).filter((opt) => opt.is_correct).map((opt) => opt.label) : [];
      question.correctAnswer = choice && options?.length
        ? field.type === "multiple"
          ? options.filter((o) => correctLabels.includes(o.text)).map((o) => o.id)
          : options.find((o) => correctLabels.includes(o.text))?.id
        : isTextAnswer(field.type) ? field.correct_answer_text || undefined : undefined;
    }
    return question;
  });
}

export function configFromApi(configuration: Partial<QuizConfig>): QuizConfig {
  return {
    max_attempts: configuration.max_attempts ?? null,
    duration_minutes: configuration.duration_minutes ?? null,
    passing_grade: configuration.passing_grade ?? null,
  };
}

export function newQuestion(type: QuestionType, now = Date.now()): QuizQuestion {
  return {
    id: `q_${now}`,
    type,
    question: "",
    options: isChoice(type) ? [{ id: `opt_${now}_1`, text: "Opsi A" }, { id: `opt_${now}_2`, text: "Opsi B" }] : undefined,
    points: type === "longtext" ? 10 : type === "shorttext" || type === "number" ? 5 : 2,
  };
}

export function isCorrectOption(question: QuizQuestion, optionId: string): boolean {
  return question.type === "single"
    ? question.correctAnswer === optionId
    : Array.isArray(question.correctAnswer) && question.correctAnswer.includes(optionId);
}

export function toggleCorrect(question: QuizQuestion, optionId: string): QuizQuestion {
  if (question.type === "single") return { ...question, correctAnswer: optionId };
  const current = Array.isArray(question.correctAnswer) ? question.correctAnswer : [];
  const next = current.includes(optionId) ? current.filter((id) => id !== optionId) : [...current, optionId];
  return { ...question, correctAnswer: next };
}

export const MIN_OPTIONS = 2;

export function removeOption(question: QuizQuestion, index: number): QuizQuestion {
  const options = question.options || [];
  if (options.length <= MIN_OPTIONS) return question;
  const removed = options[index];
  const nextOptions = options.filter((_, i) => i !== index);
  if (question.type === "single") {
    const correctAnswer = question.correctAnswer === removed?.id ? nextOptions[0]?.id : question.correctAnswer;
    return { ...question, options: nextOptions, correctAnswer };
  }
  const current = Array.isArray(question.correctAnswer) ? question.correctAnswer : [];
  return { ...question, options: nextOptions, correctAnswer: current.filter((id) => id !== removed?.id) };
}

export function addOption(question: QuizQuestion, now = Date.now()): QuizQuestion {
  const options = question.options || [];
  return { ...question, options: [...options, { id: `opt_${now}`, text: `Opsi ${options.length + 1}` }] };
}

export function moveQuestion(questions: QuizQuestion[], from: number, to: number): QuizQuestion[] {
  if (from === to) return questions;
  const next = [...questions];
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved);
  return next;
}

export const totalPoints = (questions: QuizQuestion[]) => questions.reduce((sum, q) => sum + (q.points || 0), 0);

export function isTemporaryQuizId(itemId: string): boolean {
  return itemId.length >= 13 && !isNaN(Number(itemId)) && Number(itemId) > 1e12;
}
