"use client";

interface QuizQuestion {
  id: number;
  type: string;
  content?: string;
  points?: number;
}

interface StartAttemptScreenProps {
  quizTitle: string;
  questionCount: number;
  quizQuestions: QuizQuestion[];
  onStart: () => void;
  isUnlimitedAttempt?: boolean;
  attemptsUsed?: number;
  maxAttempts?: number | null;
  attemptsLeft?: number | null;
  passingGrade?: number | null;
  durationMinutes?: number | null;
  isClassExpired?: boolean;
  isResuming?: boolean;
  contentId?: number;
}

export default function StartAttemptScreen({
  quizTitle,
  questionCount,
  quizQuestions,
  onStart,
  isUnlimitedAttempt = false,
  attemptsUsed = 0,
  maxAttempts = null,
  attemptsLeft = null,
  passingGrade = null,
  durationMinutes = null,
  isClassExpired = false,
  isResuming = false,
  contentId,
}: StartAttemptScreenProps) {
  const pilihanGanda = quizQuestions.filter(
    (q) => q.type === "single" || q.type === "multiple"
  ).length;
  const isian = quizQuestions.filter(
    (q) =>
      q.type === "shorttext" ||
      q.type === "longtext" ||
      q.type === "number"
  ).length;

  let jenisLabel = "Pilihan Ganda";
  if (pilihanGanda > 0 && isian > 0) jenisLabel = "Campuran";
  else if (isian > 0 && pilihanGanda === 0) jenisLabel = "Isian";

  const isReAttempt = attemptsUsed > 0;

  if (!quizQuestions || quizQuestions.length === 0 || questionCount === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-neutral4 p-6 md:p-8 flex-1 flex flex-col">
        <div className="flex items-center gap-2 mb-3">
          <span className="px-2.5 py-0.5 bg-purple-100 text-purple-700 text-[10px] font-bold tracking-wider rounded uppercase">
            QUIZ
          </span>
          {contentId && (
            <span className="px-2.5 py-0.5 bg-[#F1F5F9] text-[#64748B] text-[10px] font-bold tracking-wider rounded uppercase">
              ID {contentId}
            </span>
          )}
        </div>

        <div className="min-h-[200px] flex flex-col items-center justify-center text-center px-4">
          <svg className="w-12 h-12 text-neutral3 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5.586a1 1 0 0 1 .707.293l5.414 5.414a1 1 0 0 1 .293.707V19a2 2 0 0 1-2 2z" />
          </svg>
          <p className="text-sm font-medium text-neutral2">Materi belum tersedia</p>
          <p className="text-xs text-neutral3 mt-1">Konten untuk quiz ini belum ditambahkan.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center min-h-full py-14">
      <div className="w-[340px] bg-white rounded-xl shadow-lg border border-neutral4 p-6">
        {/* Badge */}
        <div className="flex items-center gap-2 mb-3">
          <span className="inline-block px-3 py-1 bg-purple-100 text-purple-700 text-xs font-semibold rounded-full">
            Quiz
          </span>
          {contentId && (
            <span className="px-2.5 py-0.5 bg-[#F1F5F9] text-[#64748B] text-[10px] font-bold tracking-wider rounded uppercase">
              ID {contentId}
            </span>
          )}
        </div>

        {/* Title */}
        <div className="mb-4">
          <h1 className="text-lg font-bold text-neutral1 mb-1">{quizTitle}</h1>
        </div>

        {/* Stats Row */}
        <div className="flex items-center gap-6 mb-2">
          <div className="flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-neutral2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
              <polyline points="10 9 9 9 8 9" />
            </svg>
            <span className="text-xs text-neutral2">{jenisLabel}</span>
          </div>
          <div className="flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-neutral2">
              <circle cx="12" cy="12" r="10" />
              <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
              <line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
            <span className="text-xs text-neutral2">{questionCount} soal</span>
          </div>
          {!isUnlimitedAttempt && passingGrade && (
            <div className="flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-neutral2">
                <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="text-xs text-neutral2">KKM: {passingGrade}</span>
            </div>
          )}
        </div>

        {/* Divider */}
        <div className="border-t border-neutral4 mb-4" />

        {/* Config Info - 2 column grid for section level */}
        {!isUnlimitedAttempt && (maxAttempts !== null || durationMinutes) && (
          <div className="mb-4 grid grid-cols-2 gap-3">
            {durationMinutes && (
              <div className="bg-neutral5 rounded-lg p-3">
                <p className="text-xs text-neutral3 mb-1">Durasi</p>
                <p className="text-base font-medium text-neutral1">{durationMinutes} menit</p>
              </div>
            )}
            {maxAttempts !== null && (
              <div className="bg-neutral5 rounded-lg p-3">
                <p className="text-xs text-neutral3 mb-1">Percobaan Tersisa</p>
                <p className="text-base font-medium text-neutral1">{attemptsLeft ?? maxAttempts} / {maxAttempts}</p>
              </div>
            )}
          </div>
        )}

        {/* Attempt Info */}
        {isUnlimitedAttempt && !isClassExpired && (
          <div className="mb-4 px-3 py-2.5 rounded-lg border bg-blue-50 border-blue-100">
            <div className="flex items-center gap-2">
              <svg className="w-4 h-4 shrink-0 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                <path d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              <p className="text-xs font-medium text-blue-700">Quiz dapat diulang</p>
            </div>
          </div>
        )}

        {isClassExpired && (
          <div className="mb-4 px-3 py-2.5 bg-amber-50 border border-amber-200 rounded-lg">
            <div className="flex items-center gap-2">
              <svg
                className="w-4 h-4 text-amber-500 shrink-0"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                strokeWidth={2}
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>

              <p className="text-xs text-amber-700 font-medium">
                Timeline kelas sudah berakhir. Quiz tidak dapat dikerjakan.
              </p>
            </div>
          </div>
        )}

        {/* Instructions */}
        <div className="space-y-2.5 mb-6">
          <div className="flex items-start gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary1 mt-0.5">
              <polyline points="20 6 9 17 4 12" />
            </svg>
            <span className="text-sm text-neutral2">
              {isResuming
                ? "Klik \"Lanjutkan\" untuk melanjutkan quiz yang sedang berlangsung"
                : isReAttempt
                  ? "Klik \"Mulai\" untuk mencoba lagi"
                  : "Klik tombol \"Mulai\" untuk memulai quiz"}
            </span>
          </div>
          <div className="flex items-start gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary1 mt-0.5">
              <polyline points="20 6 9 17 4 12" />
            </svg>
            <span className="text-sm text-neutral2">Pilih jawaban yang paling tepat</span>
          </div>
          <div className="flex items-start gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary1 mt-0.5">
              <polyline points="20 6 9 17 4 12" />
            </svg>
            <span className="text-sm text-neutral2">Klik &ldquo;Submit&rdquo; setelah menyelesaikan semua soal</span>
          </div>
        </div>

        {/* Start Button */}
        <button
          onClick={onStart}
          disabled={isClassExpired}
          className={`w-full font-semibold py-3 px-4 rounded-lg transition-colors duration-200 ${isClassExpired
            ? "bg-neutral4 text-neutral2 cursor-not-allowed"
            : "bg-primary1 hover:bg-primary2 text-white"
            }`}
        >
          {isClassExpired
            ? "Kelas Sudah Berakhir"
            : isResuming
              ? "Lanjutkan Quiz"
              : isReAttempt
                ? "Coba Lagi"
                : "Mulai Attempt"}
        </button>
      </div>
    </div>
  );
}