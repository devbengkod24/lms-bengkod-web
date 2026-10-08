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

// BE mengirim jawaban attempt best dan latest sekaligus; tampilkan attempt terbaru saja.
export const latestAttemptAnswers = <T extends { attempt_number?: number }>(submission: {
  answers?: T[];
  latest_attempt_number?: number;
}): T[] => {
  const answers = submission.answers ?? [];
  const latest = submission.latest_attempt_number;
  return latest ? answers.filter((a) => a.attempt_number === latest) : answers;
};

// Jawaban multiple disimpan sebagai join(", "); cocokkan per segmen utuh, bukan substring.
// ponytail: label yang merupakan gabungan label lain tetap ambigu, hilang kalau BE memakai selected_options.
export const parseMultipleAnswer = (value: string, labels: string[]): string[] =>
  labels.filter((label) => `, ${value}, `.includes(`, ${label}, `));

// Skor percobaan terakhir, hanya kalau sudah lebih dari satu percobaan (skor utama tetap best_score).
export const latestAttemptScore = (submission: {
  latest_attempt_number?: number;
  latest_score?: number | null;
}): number | undefined =>
  (submission.latest_attempt_number ?? 1) > 1 ? submission.latest_score ?? undefined : undefined;
