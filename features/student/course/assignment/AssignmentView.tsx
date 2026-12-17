"use client";

import ConfirmModal from "@/features/shared/components/ConfirmModal";

import { AssignmentBlocks } from "./AssignmentBlocks";
import type { AssignmentBlock, AssignmentViewProps } from "./types/assignment";

export default function AssignmentView({
  title,
  blocks,
  isStudent,
  isSubmitted,
  submittedAt,
  isPendingGrading,
  score,
  latestScore,
  totalPoints = 100,
  getSubmittedAnswer,
  getSubmittedScore,
  uploadedFiles,
  setUploadedFiles,
  isSubmitting,
  showSubmitModal,
  setShowSubmitModal,
  onConfirmSubmit,
  contentId,
  isClassExpired = false,
}: AssignmentViewProps) {
  const formatDate = (dateString: string) => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleDateString("id-ID", {
      day: "2-digit", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit",
    });
  };

  // Skor null = jawaban esai/file yang belum dinilai asisten.
  const pointsLabel = (block: AssignmentBlock) => {
    if (!isSubmitted) return `${block.points} poin`;
    const blockScore = getSubmittedScore(block.id);
    return blockScore === null ? "Menunggu penilaian" : `${Number(blockScore)} / ${block.points} poin`;
  };

  if (!blocks || blocks.length === 0) {
    return (
      <div className="w-full">
        <div className="min-h-[200px] flex flex-col items-center justify-center text-center px-4">
          <svg className="w-12 h-12 text-neutral3 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5.586a1 1 0 0 1 .707.293l5.414 5.414a1 1 0 0 1 .293.707V19a2 2 0 0 1-2 2z" />
          </svg>
          <p className="text-sm font-medium text-neutral2">Materi belum tersedia</p>
          <p className="text-xs text-neutral3 mt-1">Konten untuk tugas ini belum ditambahkan.</p>
        </div>
      </div>
    );
  }

  return (
    <div data-student={isStudent} className="group/assignment w-full pb-10">
      {/* Header Info when submitted */}
      {isSubmitted && (
        <div className="mb-6 flex items-start justify-between gap-3 sm:gap-4">
          <div>
            <p className="text-xs sm:text-sm text-neutral2">
              Terkumpul pada {formatDate(submittedAt)}
            </p>
          </div>

          {isPendingGrading ? (
            <div className="text-right flex-shrink-0">
              <div className="flex items-center justify-end gap-1.5 sm:gap-2 text-amber-600">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 sm:w-[18px] sm:h-[18px]">
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
                <span className="font-medium text-xs sm:text-sm">Menunggu Dinilai</span>
              </div>
              <p className="text-[10px] sm:text-xs text-neutral3 mt-1">Asisten akan segera menilai</p>
            </div>
          ) : (
            <div className="text-right flex-shrink-0">
              <div className="flex items-baseline justify-end gap-0.5">
                <span className="text-xl sm:text-3xl font-semibold text-green-600">{score}</span>
                <span className="text-sm sm:text-lg text-neutral3">/ {totalPoints}</span>
              </div>
              <p className="text-[10px] sm:text-xs text-neutral3 mt-1">Sudah Dinilai</p>
              {latestScore !== undefined && (
                <p className="text-[10px] sm:text-xs text-neutral3 mt-0.5">Skor percobaan terakhir: {latestScore}</p>
              )}
            </div>
          )}
        </div>
      )}

      {isSubmitted && latestScore !== undefined && (
        <p className="text-sm font-medium text-neutral2 mb-3">
          Jawaban percobaan terakhir ({isPendingGrading ? "menunggu dinilai" : `skor ${latestScore}`})
        </p>
      )}

      {!blocks.length && <p className="text-sm text-muted">Instruksi penugasan belum tersedia.</p>}
      <AssignmentBlocks blocks={blocks} pointsLabel={pointsLabel} isStudent={isStudent} isSubmitted={isSubmitted}
        getSubmittedAnswer={getSubmittedAnswer} uploadedFiles={uploadedFiles} setUploadedFiles={setUploadedFiles} isClassExpired={isClassExpired} />

      {/* Submit Button */}
      {isStudent && !isSubmitted && blocks.length > 0 && (
        <div className="mt-8 flex items-center justify-end gap-3">
          {isClassExpired && (
            <span className="text-xs text-red-600">Kelas sudah berakhir. Jawaban tidak bisa dikirim.</span>
          )}
          <button
            onClick={() => setShowSubmitModal(true)}
            disabled={isSubmitting || isClassExpired}
            className={`h-[41px] min-w-[181px] rounded-xl px-4 font-medium transition-colors text-sm ${isSubmitting || isClassExpired
              ? "bg-neutral4 text-neutral2 cursor-not-allowed"
              : "bg-navy800 hover:bg-navy700 text-white"
              }`}
          >
            {isSubmitting ? "Mengirim..." : "Kumpulkan Tugas"}
          </button>
        </div>
      )}

      <ConfirmModal
        isOpen={showSubmitModal}
        onClose={() => setShowSubmitModal(false)}
        title="Konfirmasi Pengiriman"
        message="Pastikan jawabanmu sudah benar sebelum mengirim."
        subMessage="Jawaban yang sudah dikirim tidak dapat diubah."
        cancelText="Periksa Lagi"
        confirmText="Ya, Kirim Sekarang"
        isLoading={isSubmitting}
        onConfirm={() => {
          setShowSubmitModal(false);
          onConfirmSubmit();
        }}
      />
    </div>
  );
}
