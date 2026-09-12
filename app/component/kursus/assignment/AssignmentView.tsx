"use client";

import ConfirmModal from "@/app/component/general/ConfirmModal";

interface AssignmentBlock {
  id: number;
  type: string;
  content?: string;
  points?: number;
  is_locked?: boolean;
}

interface AssignmentViewProps {
  title: string;
  blocks: AssignmentBlock[];
  isStudent: boolean;
  isSubmitted: boolean;
  submittedAt: string;
  isPendingGrading: boolean;
  score: number;
  totalPoints?: number;
  getSubmittedAnswer: (blockId: number) => string;
  getSubmittedScore: (blockId: number) => number | string;
  uploadedFiles: Record<string, File | null>;
  setUploadedFiles: React.Dispatch<React.SetStateAction<Record<string, File | null>>>;
  isSubmitting: boolean;
  showSubmitModal: boolean;
  setShowSubmitModal: (v: boolean) => void;
  onConfirmSubmit: () => void;
  contentId?: number;
}

export default function AssignmentView({
  title,
  blocks,
  isStudent,
  isSubmitted,
  submittedAt,
  isPendingGrading,
  score,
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
}: AssignmentViewProps) {
  const formatDate = (dateString: string) => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleDateString("id-ID", {
      day: "2-digit", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit",
    });
  };

  if (!blocks || blocks.length === 0) {
    return (
      <div className="w-full">
        <div className="flex items-center gap-2 mb-3">
          <span className="px-2.5 py-0.5 bg-orange-100 text-orange-700 text-[10px] font-bold tracking-wider rounded uppercase">
            ASSIGNMENT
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
          <p className="text-xs text-neutral3 mt-1">Konten untuk tugas ini belum ditambahkan.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full pb-10">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-3">
          <span className="px-2.5 py-0.5 bg-orange-100 text-orange-700 text-[10px] font-bold tracking-wider rounded uppercase">
            ASSIGNMENT
          </span>
          {contentId && (
            <span className="px-2.5 py-0.5 bg-[#F1F5F9] text-[#64748B] text-[10px] font-bold tracking-wider rounded uppercase">
              ID {contentId}
            </span>
          )}
        </div>
        {isSubmitted ? (
          <div className="flex items-start justify-between gap-3 sm:gap-4">
            <div>
              <h2 className="text-2xl font-bold text-[#0F172A] mb-1">{title}</h2>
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
              </div>
            )}
          </div>
        ) : (
          <h2 className="text-2xl font-bold text-[#0F172A]">{title}</h2>
        )}
      </div>

      {/* Blocks */}
      <div className="space-y-6">
        {blocks.map((block, index) => {
            if (block.type === "longtext") {
              const isLocked = block.is_locked ?? true;
              if (isLocked) {
                return (
                  <div key={block.id || index} className="border-l-4 border-blue-500 bg-white px-5 py-4 rounded-r-lg">
                    <p className="text-[11px] font-semibold tracking-widest text-blue-500 uppercase mb-1.5 m-0">Penugasan</p>
                    <p className="text-[14px] text-gray-800 leading-relaxed m-0 whitespace-pre-wrap">{block.content || "Tidak ada instruksi"}</p>
                  </div>
                );
              }
              return (
                <div key={block.id || index} className="bg-white border border-gray-200 rounded-xl px-5 py-4">
                  <div className="flex items-center mb-3">
                    <p className="text-[11px] font-semibold tracking-widest text-gray-400 uppercase flex items-center gap-1.5 m-0">
                      <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>
                      Jawaban
                    </p>
                    {(block.points !== undefined && block.points !== null) && (
                      <span className="ml-auto text-[12px] font-medium bg-gray-50 border border-gray-200 rounded-full px-2.5 py-0.5 text-gray-500">
                        {isSubmitted ? `${Number(getSubmittedScore(block.id))} / ${block.points} poin` : `${block.points} poin`}
                      </span>
                    )}
                  </div>
                  {isStudent ? (
                    isSubmitted ? (
                      <div className="w-full border border-gray-200 px-3 py-2.5 text-[14px] text-gray-800 bg-gray-50 rounded-lg min-h-[96px] whitespace-pre-wrap">
                        {getSubmittedAnswer(block.id) || <span className="text-gray-400 italic">Tidak ada jawaban</span>}
                      </div>
                    ) : (
                      <textarea
                        rows={4}
                        data-block-id={block.id}
                        placeholder="Klik jawaban di sini..."
                        className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-[14px] text-gray-800 outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-100 resize-y bg-gray-50"
                      />
                    )
                  ) : (
                    <div className="w-full border border-gray-200 px-3 py-2.5 text-[14px] text-gray-400 bg-gray-50 rounded-lg min-h-[96px] italic">
                      {isSubmitted ? "Belum ada jawaban" : (block.content || "Belum ada jawaban")}
                    </div>
                  )}
                </div>
              );
            }

            if (block.type === "file") {
              const isLocked = block.is_locked ?? true;
              if (isLocked) {
                const fileConfig = block.content ? JSON.parse(block.content) : {};
                const hasFile = fileConfig.uploadedFileName;
                return (
                  <div key={block.id || index} className="bg-white border border-gray-200 rounded-xl px-5 py-4">
                    <p className="text-[11px] font-semibold tracking-widest text-gray-400 uppercase mb-2.5 flex items-center gap-1.5">
                      <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21.44 11.05l-9.19 9.19a6 6 0 01-8.49-8.49l9.19-9.19a4 4 0 015.66 5.66l-9.2 9.19a2 2 0 01-2.83-2.83l8.49-8.48" /></svg>
                      Lampiran
                    </p>
                    {hasFile ? (
                      <div className="flex items-center gap-2.5 bg-gray-50 rounded-lg px-3 py-2">
                        <div className="w-8 h-8 bg-blue-100 rounded-md flex items-center justify-center flex-shrink-0">
                          <svg className="w-4 h-4 text-blue-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" /><polyline points="14 2 14 8 20 8" /></svg>
                        </div>
                        <span className="flex-1 text-[13px] font-medium text-gray-800 truncate">{fileConfig.uploadedFileName}</span>
                        <a href={fileConfig.uploadedFileUrl || "#"} target="_blank" rel="noopener noreferrer" className="text-[13px] text-blue-600 font-medium flex items-center gap-1 hover:underline">
                          Lihat
                          <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6" /><polyline points="15 3 21 3 21 9" /><line x1="10" y1="14" x2="21" y2="3" /></svg>
                        </a>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2.5 bg-gray-50 rounded-lg px-3 py-2">
                        <div className="w-8 h-8 bg-gray-200 rounded-md flex items-center justify-center flex-shrink-0">
                          <svg className="w-4 h-4 text-gray-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" /><polyline points="14 2 14 8 20 8" /></svg>
                        </div>
                        <span className="text-[13px] text-gray-400">Belum ada file ketentuan</span>
                      </div>
                    )}
                  </div>
                );
              }
              const fileInputId = `file-input-${block.id || index}`;
              const blockKey = String(block.id || index);
              const uploadedFile = uploadedFiles[blockKey] ?? null;
              return (
                <div key={block.id || index} className="bg-white border border-gray-200 rounded-xl px-5 py-4">
                  <div className="flex items-center mb-3">
                    <p className="text-[11px] font-semibold tracking-widest text-gray-400 uppercase flex items-center gap-1.5 m-0">
                      <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" /></svg>
                      Upload jawaban
                    </p>
                    {(block.points !== undefined && block.points !== null) && (
                      <span className="ml-auto text-[12px] font-medium bg-gray-50 border border-gray-200 rounded-full px-2.5 py-0.5 text-gray-500">
                        {isSubmitted ? `${Number(getSubmittedScore(block.id))} / ${block.points} poin` : `${block.points} poin`}
                      </span>
                    )}
                  </div>
                  {isStudent ? (
                    isSubmitted ? (
                      (() => {
                        const fileUrl = getSubmittedAnswer(block.id);
                        const fileName = fileUrl ? fileUrl.split("/").pop() || "File jawaban" : null;
                        return fileUrl ? (
                          <div className="flex items-center gap-2.5 bg-gray-50 rounded-lg px-3 py-2">
                            <div className="w-8 h-8 bg-blue-100 rounded-md flex items-center justify-center flex-shrink-0">
                              <svg className="w-4 h-4 text-blue-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" /><polyline points="14 2 14 8 20 8" /></svg>
                            </div>
                            <span className="flex-1 text-[13px] font-medium text-gray-800 truncate">{fileName}</span>
                            <a href={fileUrl} target="_blank" rel="noopener noreferrer" className="text-[13px] text-blue-600 font-medium flex items-center gap-1 hover:underline flex-shrink-0">
                              Lihat
                              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6" /><polyline points="15 3 21 3 21 9" /><line x1="10" y1="14" x2="21" y2="3" /></svg>
                            </a>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2.5 bg-gray-50 rounded-lg px-3 py-2">
                            <span className="text-[13px] text-gray-400 italic">Tidak ada file jawaban</span>
                          </div>
                        );
                      })()
                    ) : (
                      <>
                        <input type="file" id={fileInputId} className="hidden" onChange={(e) => { const file = e.target.files?.[0]; if (file) setUploadedFiles(prev => ({ ...prev, [blockKey]: file })); }} />
                        {!uploadedFile ? (
                          <label htmlFor={fileInputId} className="border-2 border-dashed border-gray-200 rounded-lg min-h-[100px] flex flex-col items-center justify-center cursor-pointer hover:bg-gray-50 transition-colors">
                            <svg className="w-6 h-6 text-gray-400 mb-1.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="16 16 12 12 8 16" /><line x1="12" y1="12" x2="12" y2="21" /><path d="M20.39 18.39A5 5 0 0018 9h-1.26A8 8 0 103 16.3" /></svg>
                            <p className="text-[13px] text-gray-500">Drag & drop file di sini</p>
                            <span className="text-[12px] text-gray-400">atau klik untuk memilih file</span>
                          </label>
                        ) : (
                          <div className="flex items-center gap-2 bg-gray-50 rounded-lg px-3 py-2">
                            <svg className="w-7 h-7 text-blue-400 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" /><polyline points="14 2 14 8 20 8" /></svg>
                            <span className="text-[13px] text-gray-700 truncate flex-1">{uploadedFile.name}</span>
                            <button type="button" onClick={() => { setUploadedFiles(prev => ({ ...prev, [blockKey]: null })); const input = document.getElementById(fileInputId) as HTMLInputElement; if (input) input.value = ""; }} className="text-gray-400 hover:text-gray-600 transition-colors">
                              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
                            </button>
                          </div>
                        )}
                      </>
                    )
                  ) : (
                    <div className="border-2 border-dashed border-gray-100 rounded-lg min-h-[100px] flex flex-col items-center justify-center bg-gray-50">
                      <svg className="w-6 h-6 text-gray-300 mb-1.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="16 16 12 12 8 16" /><line x1="12" y1="12" x2="12" y2="21" /><path d="M20.39 18.39A5 5 0 0018 9h-1.26A8 8 0 103 16.3" /></svg>
                      <p className="text-[13px] text-gray-300">Belum ada file jawaban</p>
                    </div>
                  )}
                </div>
              );
            }

            if (block.type === "richtext") {
              return (
                <div key={block.id || index} className="bg-white border border-gray-200 rounded-xl px-5 py-4">
                  <div className="prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: block.content || "" }} />
                </div>
              );
            }

            if (block.type === "image") {
              return (
                <div key={block.id || index} className="bg-white border border-gray-200 rounded-xl px-5 py-4 flex justify-center">
                  <img src={block.content} alt="" style={{ maxWidth: "720px", width: "100%", borderRadius: "8px" }} />
                </div>
              );
            }

            if (block.type === "video" && block.content) {
              return (
                <div key={block.id || index} className="bg-white border border-gray-200 rounded-xl px-5 py-4 flex justify-center">
                  <div style={{ width: "100%", maxWidth: "720px" }}>
                    {block.content.includes("youtube.com") || block.content.includes("youtu.be") ? (
                      <iframe src={block.content.replace("watch?v=", "embed/").replace("youtu.be/", "www.youtube.com/embed/")} style={{ width: "100%", aspectRatio: "16/9", borderRadius: "8px" }} allowFullScreen />
                    ) : (
                      <video src={block.content} controls className="w-full rounded-lg" />
                    )}
                  </div>
                </div>
              );
            }

            return null;
          })}
      </div>

      {/* Submit Button */}
      {isStudent && !isSubmitted && (
        <div className="mt-8 flex justify-end">
          <button
            onClick={() => setShowSubmitModal(true)}
            disabled={isSubmitting}
            className={`px-6 py-2 rounded-lg font-medium transition-colors text-sm ${isSubmitting
              ? "bg-neutral4 text-neutral2 cursor-not-allowed"
              : "bg-primary1 hover:bg-primary2 text-white"
              }`}
          >
            {isSubmitting ? "Mengirim..." : "Kirim Jawaban"}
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