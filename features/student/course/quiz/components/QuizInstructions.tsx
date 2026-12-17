export function QuizInstructions({ isResuming, isReAttempt }: { isResuming: boolean; isReAttempt: boolean }) {
  return (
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

  );
}
