import type { SubmittedAnswer } from "@/features/shared/classroom";

export type { AssignmentField, ClassroomAssignmentData, SubmittedAnswer } from "@/features/shared/classroom";

export interface AssignmentSubmission {
  submission_id?: number;
  total_score?: number | string | null;
  status?: string;
  graded_at?: string | null;
  is_graded?: boolean;
  can_edit?: boolean;
  is_past_deadline?: boolean;
  last_attempted_at?: string;
  attempted_at?: string;
  submitted_at?: string;
  answers?: SubmittedAnswer[];
}
