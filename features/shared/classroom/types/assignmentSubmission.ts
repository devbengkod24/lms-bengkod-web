import type { StudentSubmission } from "./submissionDetail";

export interface AssignmentAnswer {
  builder_field_id: number;
  value_text?: string | null;
  score: string | number | null;
}

export type AssignmentSubmission = Pick<StudentSubmission,
  "id" | "status" | "student_name" | "total_score" | "updated_at" | "submitted_at"
> & { answers?: AssignmentAnswer[] | null };
