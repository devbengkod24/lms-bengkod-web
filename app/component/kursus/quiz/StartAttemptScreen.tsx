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
}

export default function StartAttemptScreen({
  quizTitle,
  questionCount,
  quizQuestions,
  onStart,
}: StartAttemptScreenProps) {
  // Calculate question type
  const pilihanGanda = quizQuestions.filter(q => q.type === "single" || q.type === "multiple").length;
  const isian = quizQuestions.filter(q => q.type === "shorttext" || q.type === "longtext" || q.type === "number").length;

  let jenisLabel = "Pilihan Ganda";
  if (pilihanGanda > 0 && isian > 0) jenisLabel = "Campuran";
  else if (isian > 0 && pilihanGanda === 0) jenisLabel = "Isian";

  return (
    <div className="flex items-center justify-center  min-h-full py-14">
      <div className="w-[340px] bg-white rounded-xl shadow-lg border border-neutral4 p-6">
        {/* Badge */}
        <div className="mb-3">
          <span className="inline-block px-3 py-1 bg-purple-100 text-purple-700 text-xs font-semibold rounded-full">
            Quiz
          </span>
        </div>

        {/* Title & Subtitle */}
        <div className="mb-4">
          <h1 className="text-lg font-bold text-neutral1 mb-1">{quizTitle}</h1>
          <p className="text-sm text-neutral3">Quiz</p>
        </div>

        {/* Stats Row - Tipe soal first, then jumlah */}
        <div className="flex items-center gap-6 mb-4">
          <div className="flex items-center gap-2">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-neutral2"
            >
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
              <polyline points="10 9 9 9 8 9" />
            </svg>
            <span className="text-sm text-neutral2">{jenisLabel}</span>
          </div>
          <div className="flex items-center gap-2">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-neutral2"
            >
              <circle cx="12" cy="12" r="10" />
              <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
              <line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
            <span className="text-sm text-neutral2">{questionCount} soal</span>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-neutral4 mb-4" />

        {/* Instructions */}
        <div className="space-y-2.5 mb-6">
          <div className="flex items-start gap-2">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-primary1 mt-0.5"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
            <span className="text-sm text-neutral2">Klik tombol &ldquo;Mulai&rdquo; untuk memulai quiz</span>
          </div>
          <div className="flex items-start gap-2">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-primary1 mt-0.5"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
            <span className="text-sm text-neutral2">Pilih jawaban yang paling tepat</span>
          </div>
          <div className="flex items-start gap-2">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-primary1 mt-0.5"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
            <span className="text-sm text-neutral2">Klik &ldquo;Submit&rdquo; setelah menyelesaikan semua soal</span>
          </div>
        </div>

        {/* Start Button */}
        <button
          onClick={onStart}
          className="w-full bg-primary1 hover:bg-primary2 text-white font-semibold py-3 px-4 rounded-lg transition-colors duration-200"
        >
          Mulai Attempt
        </button>
      </div>
    </div>
  );
}