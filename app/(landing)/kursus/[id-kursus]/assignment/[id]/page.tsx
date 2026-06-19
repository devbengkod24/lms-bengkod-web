"use client";
import { useKursusContext } from "@/app/component/kursus/KursusContext";
import { getContentDetail, submitQuizAnswer, getQuizSubmission } from "@/app/api/kursus";
import { uploadFile } from "@/app/api/request";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import Cookies from "js-cookie";
import Modal from "@/app/component/general/Modal";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default function AssignmentPage() {
  const { courseId, sections, setCurrentArticle } = useKursusContext();
  const pathname = usePathname();
  const pathParts = pathname.split("/");
  const idKursus = Number(pathParts[2]);
  const assignmentId = Number(pathParts[4]);

  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [assignmentData, setAssignmentData] = useState<any>(null);
  const [uploadedFiles, setUploadedFiles] = useState<Record<string, File | null>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionStatus, setSubmissionStatus] = useState<string>("");
  const [submittedAt, setSubmittedAt] = useState<string>("");
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submittedAnswers, setSubmittedAnswers] = useState<{ builder_field_id: number; value_text: string; score?: string | number }[]>([]);

  let userRole = Cookies.get("user_role") || "unknown";
  if (userRole === "assistant") userRole = "asisten";
  if (userRole === "lecture") userRole = "dosen";
  const isStudent = userRole === "student";

  useEffect(() => {
    const fetchAssignmentDetail = async () => {
      try {
        const allItems: { id: number; name: string; type: string }[] = [];
        const sortedSections = [...sections].sort((a: any, b: any) => a.sort_order - b.sort_order);
        sortedSections.forEach((section: any) => {
          const isSectionLevel = section.type?.toUpperCase() === "QUIZ" || section.type?.toUpperCase() === "ASSIGNMENT";
          if (isSectionLevel) {
            allItems.push({ id: section.id, name: section.title || section.name, type: section.type?.toUpperCase() || "ASSIGNMENT" });
            return;
          }
          const sortedSubs = [...(section.sub_sections || [])].sort((a: any, b: any) => a.sort_order - b.sort_order);
          sortedSubs.forEach((sub: any) => {
            allItems.push({ id: sub.id, name: sub.title, type: "SUB_SECTION" });
            const sortedSubSubs = [...(sub.sub_sub_sections || [])].sort((a: any, b: any) => a.sort_order - b.sort_order);
            sortedSubSubs.forEach((subSub: any) => {
              allItems.push({ id: subSub.id, name: subSub.title, type: "SUB_SUB_SECTION" });
            });
          });
        });

        const currentIndex = allItems.findIndex(
          (a) => a.id === assignmentId && a.type === "ASSIGNMENT"
        );
        const prevItem = currentIndex > 0 ? allItems[currentIndex - 1] : null;
        const nextItem = currentIndex < allItems.length - 1 ? allItems[currentIndex + 1] : null;

        const response = await getContentDetail(idKursus, "section", assignmentId);
        const data = response.data || response;
        setAssignmentData(data);
        setCurrentArticle({
          id: data.id,
          title: data.title,
          type: "ASSIGNMENT",
          prev: prevItem ? { id: prevItem.id, name: prevItem.name, type: prevItem.type } : null,
          next: nextItem ? { id: nextItem.id, name: nextItem.name, type: nextItem.type } : null,
        });

        if (isStudent) {
          try {
            const submissionData = await getQuizSubmission(idKursus, "section", assignmentId);
            if (submissionData.submission_id) {
              setSubmissionStatus(submissionData.status || "");
              setSubmittedAt(submissionData.last_attempted_at || "");
              setSubmittedAnswers(submissionData.answers || []);
              setIsSubmitted(true);
            }
          } catch {
            // Belum ada submission
          }
        }
      } catch (error) {
        console.error("Error fetching assignment:", error);
      }
    };
    fetchAssignmentDetail();
  }, [idKursus, assignmentId, sections]);

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      const answers: { builder_field_id: number; value_text: string }[] = [];

      if (assignmentData?.builder_fields) {
        for (const block of assignmentData.builder_fields) {
          if (block.is_locked) continue;
          const blockKey = String(block.id);

          if (block.type === "file") {
            const file = uploadedFiles[blockKey];
            if (file) {
              const uploadData = await uploadFile(file);
              answers.push({ builder_field_id: block.id, value_text: uploadData.url });
            }
          }

          if (block.type === "longtext") {
            const textarea = document.querySelector<HTMLTextAreaElement>(
              `textarea[data-block-id="${block.id}"]`
            );
            if (textarea?.value) {
              answers.push({ builder_field_id: block.id, value_text: textarea.value });
            }
          }
        }
      }

      const classroomId = Number(Cookies.get("current_classroom_id") ?? 0);
      await submitQuizAnswer(idKursus, "section", assignmentId, answers, classroomId);

      // Re-fetch my-submission untuk data lengkap
      const submissionData = await getQuizSubmission(idKursus, "section", assignmentId);
      setSubmissionStatus(submissionData.status || "");
      setSubmittedAt(submissionData.last_attempted_at || "");
      setSubmittedAnswers(submissionData.answers || []);
      setIsSubmitted(true);
      toast.success("Jawaban berhasil dikirim!");
    } catch (error) {
      console.error("Submit error:", error);
      toast.error("Gagal mengirim jawaban. Silakan coba lagi.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!assignmentData) {
    return (
      <div className="max-w-6xl mx-auto px-6 py-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-neutral4 rounded w-1/4"></div>
          <div className="h-32 bg-neutral4 rounded"></div>
        </div>
      </div>
    );
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const isPendingGrading = submissionStatus === "PENDING_GRADING";
  const getSubmittedAnswer = (blockId: number) =>
    submittedAnswers.find((a) => a.builder_field_id === blockId)?.value_text || "";
  const getSubmittedScore = (blockId: number) =>
    submittedAnswers.find((a) => a.builder_field_id === blockId)?.score ?? 0;

  return (
    <div className="max-w-6xl mx-auto px-6 py-6">
      <div className="space-y-6">
        {isSubmitted ? (
          <div className="px-5 py-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold text-neutral1 mb-1">{assignmentData.title}</h2>
                <p className="text-sm text-neutral2">
                  Terkumpul pada {submittedAt ? formatDate(submittedAt) : "-"}
                </p>
              </div>

              {isPendingGrading ? (
                <div className="text-right flex-shrink-0">
                  <div className="flex items-center justify-end gap-2 text-amber-600">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="12" r="10" />
                      <polyline points="12 6 12 12 16 14" />
                    </svg>
                    <span className="font-medium text-sm">Menunggu Dinilai</span>
                  </div>
                  <p className="text-xs text-neutral3 mt-1">Asisten akan segera menilai</p>
                </div>
              ) : (
                <div className="text-right flex-shrink-0">
                  <div className="flex items-baseline justify-end gap-0.5">
                    <span className="text-3xl font-semibold text-green-600">
                      {Number(submittedAnswers.reduce((sum, a) => sum + Number(a.score ?? 0), 0))}
                    </span>
                    <span className="text-lg text-neutral3">/ 100</span>
                  </div>
                  <p className="text-xs text-neutral3 mt-1">Sudah Dinilai</p>
                </div>
              )}
            </div>
          </div>
        ) : (
          /* Kalau belum submit, title tetap tampil di luar */
          <h2 className="text-xl font-semibold text-neutral1 pt-4 pl-4">{assignmentData.title}</h2>
        )}

        {(!assignmentData.builder_fields || assignmentData.builder_fields.length === 0) ? (
          <p className="text-neutral3 italic">Belum ada instruksi tugas</p>
        ) : (
          assignmentData.builder_fields.map((block: any, index: number) => {
            // longtext
            if (block.type === "longtext") {
              const isLocked = block.is_locked ?? true;
              if (isLocked) {
                return (
                  <div key={block.id || index} className="border-l-4 border-blue-500 bg-white pl-4 pr-4 py-3 rounded-r-lg">
                    <p className="text-[11px] font-semibold tracking-widest text-blue-500 uppercase mb-1.5 m-0">
                      Penugasan
                    </p>
                    <p className="text-[14px] text-gray-800 leading-relaxed m-0 whitespace-pre-wrap">
                      {block.content || "Tidak ada instruksi"}
                    </p>
                  </div>
                );
              } else {
                return (
                  <div key={block.id || index} className="bg-white border border-gray-200 rounded-xl px-5 py-4">
                    <div className="flex items-center mb-3">
                      <p className="text-[11px] font-semibold tracking-widest text-gray-400 uppercase flex items-center gap-1.5 m-0">
                        <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
                          <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
                        </svg>
                        Jawaban
                      </p>
                      {block.points && (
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
                        {block.content || "Belum ada jawaban"}
                      </div>
                    )}
                  </div>
                );
              }
            }

            // file
            if (block.type === "file") {
              const isLocked = block.is_locked ?? true;
              if (isLocked) {
                const fileConfig = block.content ? JSON.parse(block.content) : {};
                const hasFile = fileConfig.uploadedFileName;
                return (
                  <div key={block.id || index} className="bg-white border border-gray-200 rounded-xl px-5 py-4">
                    <p className="text-[11px] font-semibold tracking-widest text-gray-400 uppercase mb-2.5 flex items-center gap-1.5">
                      <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M21.44 11.05l-9.19 9.19a6 6 0 01-8.49-8.49l9.19-9.19a4 4 0 015.66 5.66l-9.2 9.19a2 2 0 01-2.83-2.83l8.49-8.48" />
                      </svg>
                      Lampiran
                    </p>
                    {hasFile ? (
                      <div className="flex items-center gap-2.5 bg-gray-50 rounded-lg px-3 py-2">
                        <div className="w-8 h-8 bg-blue-100 rounded-md flex items-center justify-center flex-shrink-0">
                          <svg className="w-4 h-4 text-blue-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
                            <polyline points="14 2 14 8 20 8" />
                          </svg>
                        </div>
                        <span className="flex-1 text-[13px] font-medium text-gray-800 truncate">{fileConfig.uploadedFileName}</span>
                        <a
                          href={fileConfig.uploadedFileUrl || "#"}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[13px] text-blue-600 font-medium flex items-center gap-1 hover:underline"
                        >
                          Lihat
                          <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6" />
                            <polyline points="15 3 21 3 21 9" />
                            <line x1="10" y1="14" x2="21" y2="3" />
                          </svg>
                        </a>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2.5 bg-gray-50 rounded-lg px-3 py-2">
                        <div className="w-8 h-8 bg-gray-200 rounded-md flex items-center justify-center flex-shrink-0">
                          <svg className="w-4 h-4 text-gray-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
                            <polyline points="14 2 14 8 20 8" />
                          </svg>
                        </div>
                        <span className="text-[13px] text-gray-400">Belum ada file ketentuan</span>
                      </div>
                    )}
                  </div>
                );
              } else {
                // Upload jawaban — wrapped with isStudent check
                const fileInputId = `file-input-${block.id || index}`;
                const blockKey = String(block.id || index);
                return (
                  <div key={block.id || index} className="bg-white border border-gray-200 rounded-xl px-5 py-4">
                    <div className="flex items-center mb-3">
                      <p className="text-[11px] font-semibold tracking-widest text-gray-400 uppercase flex items-center gap-1.5 m-0">
                        <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
                          <polyline points="17 8 12 3 7 8" />
                          <line x1="12" y1="3" x2="12" y2="15" />
                        </svg>
                        Upload jawaban
                      </p>
                      {block.points && (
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
                                <svg className="w-4 h-4 text-blue-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                  <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
                                  <polyline points="14 2 14 8 20 8" />
                                </svg>
                              </div>
                              <span className="flex-1 text-[13px] font-medium text-gray-800 truncate">{fileName}</span>
                              <a
                                href={fileUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[13px] text-blue-600 font-medium flex items-center gap-1 hover:underline flex-shrink-0"
                              >
                                Lihat
                                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                  <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6" />
                                  <polyline points="15 3 21 3 21 9" />
                                  <line x1="10" y1="14" x2="21" y2="3" />
                                </svg>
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
                          <input
                            type="file"
                            id={fileInputId}
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) setUploadedFiles(prev => ({ ...prev, [blockKey]: file }));
                            }}
                          />
                          {!uploadedFiles[blockKey] ? (
                            <label
                              htmlFor={fileInputId}
                              className="border-2 border-dashed border-gray-200 rounded-lg min-h-[100px] flex flex-col items-center justify-center cursor-pointer hover:bg-gray-50 transition-colors"
                            >
                              <svg className="w-6 h-6 text-gray-400 mb-1.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <polyline points="16 16 12 12 8 16" />
                                <line x1="12" y1="12" x2="12" y2="21" />
                                <path d="M20.39 18.39A5 5 0 0018 9h-1.26A8 8 0 103 16.3" />
                              </svg>
                              <p className="text-[13px] text-gray-500">Drag & drop file di sini</p>
                              <span className="text-[12px] text-gray-400">atau klik untuk memilih file</span>
                            </label>
                          ) : (
                            <div className="flex items-center gap-2 bg-gray-50 rounded-lg px-3 py-2">
                              <svg className="w-7 h-7 text-blue-400 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
                                <polyline points="14 2 14 8 20 8" />
                              </svg>
                              <span className="text-[13px] text-gray-700 truncate flex-1">{uploadedFiles[blockKey]!.name}</span>
                              <button
                                type="button"
                                onClick={() => {
                                  setUploadedFiles(prev => ({ ...prev, [blockKey]: null }));
                                  const input = document.getElementById(fileInputId) as HTMLInputElement;
                                  if (input) input.value = "";
                                }}
                                className="text-gray-400 hover:text-gray-600 transition-colors"
                              >
                                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                  <line x1="18" y1="6" x2="6" y2="18" />
                                  <line x1="6" y1="6" x2="18" y2="18" />
                                </svg>
                              </button>
                            </div>
                          )}
                        </>
                      )
                    ) : (
                      <div className="border-2 border-dashed border-gray-100 rounded-lg min-h-[100px] flex flex-col items-center justify-center bg-gray-50">
                        <svg className="w-6 h-6 text-gray-300 mb-1.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="16 16 12 12 8 16" />
                          <line x1="12" y1="12" x2="12" y2="21" />
                          <path d="M20.39 18.39A5 5 0 0018 9h-1.26A8 8 0 103 16.3" />
                        </svg>
                        <p className="text-[13px] text-gray-300">Belum ada file jawaban</p>
                      </div>
                    )}
                  </div>
                );
              }
            }

            // richtext
            if (block.type === "richtext") {
              return (
                <div
                  key={block.id || index}
                  className="prose prose-sm max-w-none px-5"
                  dangerouslySetInnerHTML={{ __html: block.content || "" }}
                />
              );
            }

            // image
            if (block.type === "image") {
              return (
                <div key={block.id || index} style={{ display: "flex", justifyContent: "center" }}>
                  <img src={block.content} alt="" style={{ maxWidth: "720px", width: "100%", borderRadius: "8px" }} />
                </div>
              );
            }

            // video
            if (block.type === "video" && block.content) {
              return (
                <div key={block.id || index} style={{ display: "flex", justifyContent: "center" }}>
                  <div style={{ width: "100%", maxWidth: "720px" }}>
                    {block.content.includes("youtube.com") || block.content.includes("youtu.be") ? (
                      <iframe
                        src={block.content.replace("watch?v=", "embed/").replace("youtu.be/", "www.youtube.com/embed/")}
                        style={{ width: "100%", aspectRatio: "16/9", borderRadius: "8px" }}
                        allowFullScreen
                      />
                    ) : (
                      <video src={block.content} controls className="w-full rounded-lg" />
                    )}
                  </div>
                </div>
              );
            }

            return null;
          })
        )}

        {/* Submit Button - only for student and not yet submitted */}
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
        <Modal
          isOpen={showSubmitModal}
          onClose={() => setShowSubmitModal(false)}
          title="Konfirmasi Pengiriman"
        >
          <div className="py-4">
            <p className="text-sm text-gray-600 mb-1">Pastikan jawabanmu sudah benar sebelum mengirim.</p>
            <p className="text-sm text-amber-600 font-medium">Jawaban yang sudah dikirim tidak dapat diubah.</p>
          </div>
          <div className="flex justify-end gap-3 pt-2 border-t">
            <button
              onClick={() => setShowSubmitModal(false)}
              className="px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
            >
              Periksa Lagi
            </button>
            <button
              onClick={() => {
                setShowSubmitModal(false);
                handleSubmit();
              }}
              disabled={isSubmitting}
              className="px-4 py-2 text-sm font-medium text-white bg-primary1 hover:bg-primary2 rounded-lg transition-colors disabled:bg-neutral4"
            >
              Ya, Kirim Sekarang
            </button>
          </div>
        </Modal>
      </div>
      <ToastContainer />
    </div>
  );
}