import type { ComponentProps } from "react";
import type QuizForm from "../../quiz/QuizForm";
import type AssignmentView from "../../assignment/AssignmentView";

export type LessonQuestions = ComponentProps<typeof QuizForm>["questions"];
export type LessonAssignments = ComponentProps<typeof AssignmentView>["blocks"];
export type LessonType = "sub-section" | "sub-sub-section";

export interface LessonBlock {
  type: string;
  content: string;
  sort_order: number;
}

export type RawLessonBlock = Partial<LessonBlock> & { order?: number };

export interface LessonData {
  id: number;
  title?: string;
  item_type?: string;
  builder_fields?: RawLessonBlock[];
  blocks?: RawLessonBlock[];
  content?: string;
  body?: string;
}
