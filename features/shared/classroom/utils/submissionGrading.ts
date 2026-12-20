import { isManualGradingField } from "@/app/api/kursus";
import type { ModuleType } from "../types/classroomDetail";
import type { Scores, StudentSubmission, SubmissionField } from "../types/submissionDetail";

export function initialScores(submission: StudentSubmission | null) {
  const scores: Scores = {};
  submission?.answers?.forEach(answer => {
    scores[answer.builder_field_id] = Number(answer.score) || 0;
  });
  return scores;
}

export function getAnswer(submission: StudentSubmission, id: number) {
  return submission.answers?.find(answer => answer.builder_field_id === id);
}

export function manualScores(type: ModuleType, questions: SubmissionField[], submission: StudentSubmission, scores: Scores) {
  return questions
    .filter(q => (type === "QUIZ" || !(q.is_locked ?? true)) && isManualGradingField(q) && getAnswer(submission, q.id))
    .map(q => ({ builder_field_id: Number(q.id), score: scores[q.id] ?? 0 }));
}

export function submissionDate(type: ModuleType, submission: StudentSubmission) {
  const value = type === "QUIZ" ? submission.submitted_at :
    submission.updated_at || submission.last_attempted_at || submission.attempted_at || submission.submitted_at;
  return value ? new Date(value).toLocaleString("id-ID", {
    dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Jakarta",
  }) : "-";
}
