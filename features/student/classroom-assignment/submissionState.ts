import type { AssignmentSubmission } from "./types";

export function submissionState(submission: AssignmentSubmission | null, overdue: boolean, readOnly = false) {
  const graded = submission?.is_graded === true || submission?.status === "GRADED";
  const closed = overdue || submission?.is_past_deadline === true;
  const editable = !readOnly && !closed && !graded && submission?.can_edit !== false;
  const submittedAt = submission?.submitted_at || submission?.last_attempted_at || submission?.attempted_at;
  const status = graded ? "graded" : submission?.status === "PENDING_GRADING" ? "pending"
    : submission ? "submitted" : readOnly ? "archived" : closed ? "overdue" : "open";
  return { graded, editable, submittedAt, status } as const;
}
