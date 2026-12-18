export type EditorKind = "article" | "quiz" | "tugas";

// Konteks dari query string form-builder.
export type SaveContext = {
  category: string;
  isTemporary: boolean;
  parentSectionId: string | null;
  isFromSection: boolean;
  subSectionId: string;
  sectionId: string;
  courseId: string | null;
};

export type SaveAction = "createContent" | "createSection" | "updateSection" | "updateContent" | "updateSubSection";
export type SaveTarget = { action: SaveAction; fields: Record<string, string | number | boolean> };

// Data builder datang dari localStorage, jadi bentuknya longgar.
export type ArticleBlockInput = { type: string; content?: unknown };
export type QuizOptionInput = { id: string | number; text?: string };
export type QuizQuestionInput = {
  builder_field_id?: number | null;
  type: string;
  question?: string;
  points?: number;
  options?: QuizOptionInput[];
  correctAnswer?: unknown;
};
export type QuizConfigInput = { max_attempts?: number | null; duration_minutes?: number | null; passing_grade?: number | null };
export type TugasBlockInput = { builder_field_id?: number | null; type: string; content?: unknown; points?: number; is_locked?: boolean };

export type CategoryType = "article" | "task" | "quiz" | "assignment" | "tugas";

export type PreviewCategory = "article" | "tugas" | "quiz";
export interface PreviewQuestion {
  id: string;
  type: string;
  question: string;
  options?: { id: string; text: string; is_correct?: boolean }[];
  points?: number;
  correctAnswer?: string | string[];
}
export interface PreviewBlock {
  id: string;
  type: string;
  content?: string;
  uploadInstruction?: string;
  is_locked?: boolean;
  points?: number;
}
export type PreviewQuizConfig = { max_attempts: number | null; duration_minutes: number | null; passing_grade: number | null };
export type PreviewState = {
  title: string;
  blocks: PreviewBlock[];
  questions: PreviewQuestion[];
  quizConfig: PreviewQuizConfig | null;
  startTime: string;
  deadline: string;
};
