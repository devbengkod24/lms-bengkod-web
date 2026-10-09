import { getApiErrorMessage } from "@/app/lib/apiErrors";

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

// 403 kuis belum dibuka: BE mengirim data.start_time (ISO). Ditampilkan dalam WIB.
export const quizNotOpenMessage = (error: unknown): string | null => {
  const e = error as { status?: number; body?: { data?: { start_time?: unknown } | null } | null } | null;
  const start = e?.status === 403 ? e.body?.data?.start_time : undefined;
  const date = typeof start === "string" ? new Date(start) : null;
  if (!date || Number.isNaN(date.getTime())) return null;
  const when = date.toLocaleString("id-ID", {
    weekday: "long", day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Jakarta",
  });
  return `Kuis dibuka pada ${when} WIB`;
};

// Error muat konten: 403 (kuis belum dibuka, tanpa akses) tidak berubah dengan dicoba lagi.
export const contentLoadError = (error: unknown): { message: string; retry: boolean } => ({
  message: quizNotOpenMessage(error) ?? getApiErrorMessage(error, "Periksa koneksi lalu coba lagi."),
  retry: (error as { status?: number } | null)?.status !== 403,
});

// Skor percobaan terakhir, hanya kalau sudah lebih dari satu percobaan (skor utama tetap best_score).
export const latestAttemptScore = (submission: {
  latest_attempt_number?: number;
  latest_score?: number | null;
}): number | undefined =>
  (submission.latest_attempt_number ?? 1) > 1 ? submission.latest_score ?? undefined : undefined;
