import type { AssignmentSubmission } from "../types/assignmentSubmission";
import type { Scores } from "../types/submissionDetail";

export function assignmentScores(submission: AssignmentSubmission): Scores {
  const scores: Scores = {};
  for (const answer of submission.answers ?? []) {
    scores[answer.builder_field_id] = answer.score != null ? Number(answer.score) : 0;
  }
  return scores;
}

// Class assignments submit every score, including zero and newly edited fields.
export function assignmentScorePayload(scores: Scores) {
  return Object.entries(scores).map(([fieldId, score]) => ({
    builder_field_id: Number(fieldId),
    score: Number(score),
  }));
}
