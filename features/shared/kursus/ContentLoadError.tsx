"use client";

// Tanpa onRetry (mis. 403 kuis belum dibuka): pesan saja, tanpa tombol Coba lagi.
export default function ContentLoadError({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-neutral4 p-6 md:p-8 flex-1 flex flex-col">
      <div className="min-h-[200px] flex flex-col items-center justify-center text-center px-4">
        <p className="text-sm font-medium text-neutral2">{onRetry ? "Konten gagal dimuat" : "Konten belum bisa dibuka"}</p>
        <p className="text-xs text-neutral3 mt-1">{message}</p>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="mt-4 px-4 py-2 rounded-lg bg-primary1 hover:bg-primary2 text-white text-xs font-medium transition-colors"
          >
            Coba lagi
          </button>
        )}
      </div>
    </div>
  );
}
