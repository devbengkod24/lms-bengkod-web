"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import {
  getAssignmentDetailStudent,
  getMySubmissionStudent,
  submitAssignmentStudent,
} from "@/app/api/penugasan";
import { uploadFile } from "@/app/api/request";
import Cookies from "js-cookie";

const StudentClassroomTaskDetailPage = () => {
  const params = useParams();
  const idClassroom = String(params["id-classroom"]);
  const idAssignment = String(params["id-assignment"]);

  const [assignmentData, setAssignmentData] = useState<any>(null);
  const [uploadedFiles, setUploadedFiles] = useState<Record<string, File | null>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionStatus, setSubmissionStatus] = useState<string>("");
  const [submittedAt, setSubmittedAt] = useState<string>("");
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submittedAnswers, setSubmittedAnswers] = useState<{ builder_field_id: number; value_text: string; score?: string | number }[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const hasFetched = useRef(false);

  const fetchAssignmentDetail = useCallback(async () => {
    try {
      // Fetch assignment detail from V3 API
      const response = await getAssignmentDetailStudent(idClassroom, idAssignment);
      const data = response.data?.data ?? response.data;
      setAssignmentData(data);

      // Fetch my submission from V3 API
      try {
        const submissionRes = await getMySubmissionStudent(idClassroom, idAssignment);
        const submissionData = (submissionRes as any).data?.data ?? (submissionRes as any).data;
        if (submissionData && submissionData.submission_id) {
          setSubmissionStatus(submissionData.status || "");
          setSubmittedAt(
            submissionData.graded_at || 
            submissionData.last_attempted_at ||
            submissionData.attempted_at ||
            submissionData.submitted_at ||
            submissionData.created_at ||
            ""
          );
          setSubmittedAnswers(submissionData.answers || []);
          setIsSubmitted(true);
        }
      } catch (submissionError) {
        console.log("No submission found yet");
      }
    } catch (err: any) {
      setError(err.message || "Gagal memuat detail tugas");
    } finally {
      setLoading(false);
    }
  }, [idClassroom, idAssignment]);

  useEffect(() => {
    if (hasFetched.current) return;
    hasFetched.current = true;
    fetchAssignmentDetail();
  }, [fetchAssignmentDetail]);

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      const answers: { builder_field_id: number; value_text: string }[] = [];

      if (assignmentData?.builder_fields) {
        for (const block of assignmentData.builder_fields) {
          if (block.is_locked) continue;

          if (block.type === "file") {
            const blockKey = String(block.id);
            const file = uploadedFiles[blockKey];
            if (file) {
              const uploadData = await uploadFile(file);
              const fileUrl = uploadData.url;
              answers.push({ builder_field_id: block.id, value_text: fileUrl });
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

      await submitAssignmentStudent(idClassroom, idAssignment, { answers });

      // Re-fetch my-submission untuk data lengkap
      const submissionRes = await getMySubmissionStudent(idClassroom, idAssignment);
      const submissionData = (submissionRes as any).data?.data ?? (submissionRes as any).data;
      setSubmissionStatus(submissionData.status || "");
      setSubmittedAt(
        submissionData.graded_at ||
        submissionData.last_attempted_at ||
        submissionData.attempted_at ||
        submissionData.submitted_at ||
        ""
      );
      setSubmittedAnswers(submissionData.answers || []);
      setIsSubmitted(true);
      toast.success("Jawaban berhasil dikirim!");
    } catch (err: any) {
      toast.error(err.message || "Gagal mengirim jawaban. Silakan coba lagi.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    return date.toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Asia/Jakarta",
    });
  };

  const isPendingGrading = submissionStatus === "PENDING_GRADING";
  const getSubmittedAnswer = (blockId: number) =>
    submittedAnswers.find((a) => a.builder_field_id === blockId)?.value_text || "";
  const getSubmittedScore = (blockId: number) =>
    submittedAnswers.find((a) => a.builder_field_id === blockId)?.score ?? 0;

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-6 py-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="h-32 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  if (error || !assignmentData) {
    return (
      <div className="max-w-6xl mx-auto px-6 py-6">
        <p className="text-red-500">{error || "Data tidak ditemukan"}</p>
      </div>
    );
  }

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
          <h2 className="text-xl font-semibold text-neutral1 pt-4 pl-4">{assignmentData.title}</h2>
        )}

        {(!assignmentData.builder_fields || assignmentData.builder_fields.length === 0) ? (
          <p className="text-neutral3 italic px-4">Belum ada instruksi tugas</p>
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
                    {isSubmitted ? (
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
                    )}
                  </div>
                );
              }
            }

            // file
            if (block.type === "file" || block.type === "file_upload") {
              const isLocked = block.is_locked ?? true;
              if (isLocked) {
                let fileConfig: any = {};
                try {
                  fileConfig = block.content ? JSON.parse(block.content) : {};
                } catch {}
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
                // Upload jawaban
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

                    {isSubmitted ? (
                      <div className="flex items-center gap-2.5 bg-gray-50 rounded-lg px-3 py-2">
                        <div className="w-8 h-8 bg-green-100 rounded-md flex items-center justify-center flex-shrink-0">
                          <svg className="w-4 h-4 text-green-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                        </div>
                        <span className="text-[13px] text-gray-700">File sudah diupload</span>
                      </div>
                    ) : (
                      <>
                        <input
                          type="file"
                          id={fileInputId}
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              setUploadedFiles((prev) => ({ ...prev, [blockKey]: file }));
                            }
                          }}
                        />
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
                        {uploadedFiles[blockKey] && (
                          <div className="mt-2 flex items-center gap-2 bg-gray-50 rounded-lg px-3 py-2">
                            <svg className="w-7 h-7 text-blue-400 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
                              <polyline points="14 2 14 8 20 8" />
                            </svg>
                            <span className="text-[13px] text-gray-700 truncate flex-1">{uploadedFiles[blockKey]?.name}</span>
                            <button
                              type="button"
                              onClick={() => setUploadedFiles((prev) => ({ ...prev, [blockKey]: null }))}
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
                    )}
                  </div>
                );
              }
            }

            return null;
          })
        )}

        {/* Submit Button */}
        {!isSubmitted && assignmentData?.builder_fields && assignmentData.builder_fields.length > 0 && (
          <div className="flex justify-end px-4">
            <button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className={`px-6 py-2.5 rounded-lg font-medium text-white transition-colors ${
                isSubmitting
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-blue-600 hover:bg-blue-700"
              }`}
            >
              {isSubmitting ? "Mengirim..." : "Kumpulkan Tugas"}
            </button>
          </div>
        )}
      </div>

      <ToastContainer position="top-right" autoClose={3000} />
    </div>
  );
};

export default StudentClassroomTaskDetailPage;
