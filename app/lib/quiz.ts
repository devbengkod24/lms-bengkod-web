interface QuizSubmissionLike {
  status?: string;
  best_score?: number | null;
  latest_score?: number | null;
  is_passed?: boolean;
  passing_grade?: number | null;
}

export const isQuizPassed = (
  submission: QuizSubmissionLike | null | undefined,
  passingGrade: number | null | undefined
): boolean => {
  if (!submission) return false;
  if (submission.is_passed === true) return true;
  if (submission.status === "IN_PROGRESS" || submission.status === "PENDING_GRADING") return false;
  const score = submission.best_score ?? submission.latest_score ?? null;
  if (score == null) return false;
  if (passingGrade == null) return false;
  return Number(score) >= Number(passingGrade);
};