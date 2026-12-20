import type { SubmissionAnswer, SubmissionStatus } from "@/app/api/kursus";

export interface SubmissionField {
  id: number;
  type?: string;
  is_locked?: boolean | null;
  points?: number | string;
  content?: string;
  file_url?: string;
  file_name?: string;
  correct_answer_text?: string;
  options?: { id: number; label: string; is_correct: boolean; sort_order?: number }[];
}

export interface StudentSubmission {
  id: number | string;
  status?: SubmissionStatus;
  shown_attempt_number?: number;
  student_name?: string;
  student?: { name?: string };
  total_score?: number | string | null;
  submitted_at?: string | null;
  updated_at?: string | null;
  last_attempted_at?: string | null;
  attempted_at?: string | null;
  answers?: Pick<SubmissionAnswer, "builder_field_id" | "value_text" | "score">[];
}

export type Scores = Record<number, number>;

export interface AnswerProps {
  q: SubmissionField;
  answer?: NonNullable<StudentSubmission["answers"]>[number];
  scores: Scores;
  handleScoreChange: (id: number, value: number) => void;
}
