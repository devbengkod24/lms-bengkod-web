import type { SubmitAnswer } from "@/app/lib/quiz";

export type QuizQuestions = QuizQuestion[];
export type QuizStatus = "loading" | "empty" | "start" | "taking" | "submitted";

export interface QuizConfig {
  maxAttempts: number | null;
  durationMinutes: number | null;
  passingGrade: number | null;
}

export interface QuizOption {
  id: number;
  label: string;
  sort_order: number;
  is_correct?: boolean;
}

export interface QuizQuestion {
  id: number;
  type: "single" | "multiple" | "shorttext" | "longtext" | "number";
  content: string;
  points: number;
  options?: QuizOption[];
  correct_answer_text?: string;
}

export interface QuizFormProps {
  questions: QuizQuestion[];
  studentTheme?: boolean;
  isAdminOrAsisten?: boolean;
  onSubmit: (answers: SubmitAnswer[]) => void;
  onAnswersChange?: (answers: SubmitAnswer[]) => void;
  quizTitle?: string;
  // Prop untuk restore jawaban (dari restored_answers /start)
  initialAnswers?: { builder_field_id: number; value_text: string; selected_options?: number[] }[];
  // Prop untuk autosave (hanya aktif di Final Quiz bertimer)
  isTimedQuiz?: boolean;
  courseId?: number;
  quizType?: string;   // "section" | "sub-section" | "sub-sub-section"
  itemId?: number;
}
