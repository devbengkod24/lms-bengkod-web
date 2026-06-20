interface QuizSubmissionLike {
  status?: string;
  best_score?: number | null;
}

export const isQuizPassed = (
  submission: QuizSubmissionLike | null | undefined,
  passingGrade: number | null | undefined
): boolean => {
  if (!submission) return false;
  if (submission.status !== "GRADED") return false;
  if (submission.best_score == null) return false;
  if (passingGrade == null) return false;
  return Number(submission.best_score) >= Number(passingGrade);
};