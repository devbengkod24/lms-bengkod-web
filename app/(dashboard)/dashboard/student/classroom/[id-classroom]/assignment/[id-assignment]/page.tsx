"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import { useParams } from "next/navigation";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import {
  getAssignmentDetailStudent,
  getMySubmissionStudent,
  submitAssignmentStudent,
} from "@/app/api/penugasan";
import { uploadFile } from "@/app/api/request";
import ConfirmModal from "@/features/shared/components/ConfirmModal";
import { getApiErrorMessage, getApiSuccessMessage } from "@/app/lib/apiErrors";
import { parseFileValue, serializeFileAnswer } from "@/app/lib/formatFile";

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
  const [timeLeft, setTimeLeft] = useState<string>("");
  const [isOverdue, setIsOverdue] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false); // Edit mode for re-submission before deadline
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);

  const hasFetched = useRef(false);

  // ── Countdown timer ──
  useEffect(() => {
    if (!assignmentData?.end_time) return;
    const endTime = new Date(assignmentData.end_time);

    const update = () => {
      const now = new Date();
      const diff = endTime.getTime() - now.getTime();
      if (diff <= 0) {
        setIsOverdue(true);
        setTimeLeft("Waktu habis");
        return;
      }
      setIsOverdue(false);
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      if (days > 0) setTimeLeft(`${days} Hari ${hours} Jam Lagi`);
      else if (hours > 0) setTimeLeft(`${hours} Jam ${minutes} Menit Lagi`);
      else setTimeLeft(`${minutes} Menit Lagi`);
    };

    update();
    const interval = setInterval(update, 60000);
    return () => clearInterval(interval);
  }, [assignmentData?.end_time]);

  const fetchAssignmentDetail = useCallback(async () => {
    try {
      const response = await getAssignmentDetailStudent(idClassroom, idAssignment);
      const data = response.data?.data ?? response.data;
      setAssignmentData(data);
      if (data?.end_time) {
        const endTime = new Date(data.end_time);
        const now = new Date();
        setIsOverdue(endTime.getTime() - now.getTime() <= 0);
      }
 
      try {
        const submissionRes = await getMySubmissionStudent(idClassroom, idAssignment);
        const submissionData = (submissionRes as any).data?.data ?? (submissionRes as any).data;
        if (submissionData && submissionData.submission_id && submissionData.answers?.length > 0) {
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
        }
      } catch {
        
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

  useEffect(() => {
    if (!isSubmitting) return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isSubmitting]);

  const handleSubmit = async () => {
    if (assignmentData?.end_time && new Date(assignmentData.end_time).getTime() < Date.now()) {
      toast.error("Batas waktu pengumpulan tugas telah berakhir.");
      return;
    }

    setIsSubmitting(true);
    try {
      const answers: { builder_field_id: number; value_text: string }[] = [];
      if (assignmentData?.builder_fields) {
        for (const block of assignmentData.builder_fields) {
          if (block.is_locked) continue;
          if (block.type === "file" || block.type === "file_upload") {
            const blockKey = String(block.id);
            const file = uploadedFiles[blockKey];
            if (file) {
              const uploadData = await uploadFile(file);
              const originalName = file.name || (uploadData as any).file_name || "File jawaban";
              const answerValue = serializeFileAnswer(uploadData.url, originalName);
              answers.push({ builder_field_id: block.id, value_text: answerValue });
            }
          }
          if (block.type === "longtext") {
            const textarea = document.querySelector<HTMLTextAreaElement>(`textarea[data-block-id="${block.id}"]`);
            if (textarea?.value) {
              answers.push({ builder_field_id: block.id, value_text: textarea.value });
            }
          }
        }
      }
      const response = await submitAssignmentStudent(idClassroom, idAssignment, { answers });
      const submissionData = (response as any).data ?? response;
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
      toast.success(getApiSuccessMessage(response, "Jawaban berhasil dikirim!"));
    } catch (err: any) {
      toast.error(getApiErrorMessage(err, "Gagal mengirim jawaban. Silakan coba lagi."));
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleDateString("id-ID", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Asia/Jakarta",
    });
  };

  const formatDateShort = (dateString: string) => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleDateString("id-ID", {
      day: "numeric",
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

  const getScoreColorClass = (score: number) => {
    if (score > 70) return "text-green-600";
    if (score >= 55) return "text-gray-900";
    return "text-red-600";
  };

  const getLampiran = (block: any) => {
    if (block.file_url || block.file_name) {
      return {
        hasFile: true,
        fileName: block.file_name || (block.file_url ? block.file_url.split("/").pop() : "File"),
        fileUrl: block.file_url || block.content || "#",
      };
    }
    const parsed = parseFileValue(block.content);
    return {
      hasFile: parsed.hasFile,
      fileName: parsed.fileName,
      fileUrl: parsed.fileUrl,
    };
  };

  if (loading) {
    return (
      <div className="w-full">
        <div className="animate-pulse space-y-4">
          {/* Header Card Skeleton */}
          <div className="bg-white border border-gray-200 rounded-xl px-5 py-4">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-4 flex-1 min-w-0">
                <div className="w-12 h-12 bg-neutral5 rounded-xl flex-shrink-0"></div>
                <div className="flex-1 min-w-0">
                  <div className="h-6 bg-neutral5 rounded w-1/3 mb-3"></div>
                  <div className="flex gap-4 mb-3">
                    <div className="h-4 bg-neutral5 rounded w-1/4"></div>
                    <div className="h-4 bg-neutral5 rounded w-1/4"></div>
                  </div>
                  <div className="flex gap-2">
                    <div className="h-6 bg-neutral5 rounded-full w-24"></div>
                    <div className="h-6 bg-neutral5 rounded-full w-28"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Builder Fields Skeletons */}
          {/* Lampiran skeleton */}
          <div className="bg-white border border-gray-200 rounded-xl px-5 py-4">
            <div className="h-4 bg-neutral5 rounded w-16 mb-3"></div>
            <div className="h-10 bg-neutral5 rounded-lg w-full"></div>
          </div>

          {/* Instruction skeleton */}
          <div className="border-l-4 border-neutral4 bg-white pl-4 pr-4 py-3 rounded-r-lg">
            <div className="h-4 bg-neutral5 rounded w-20 mb-2"></div>
            <div className="space-y-2">
              <div className="h-4 bg-neutral5 rounded w-full"></div>
              <div className="h-4 bg-neutral5 rounded w-5/6"></div>
            </div>
          </div>

          {/* Answer field / essay skeleton */}
          <div className="bg-white border border-gray-200 rounded-xl px-5 py-4">
            <div className="flex justify-between items-center mb-3">
              <div className="h-4 bg-neutral5 rounded w-24"></div>
              <div className="h-6 bg-neutral5 rounded-full w-16"></div>
            </div>
            <div className="h-28 bg-neutral5 rounded-lg w-full"></div>
          </div>

          {/* File upload skeleton */}
          <div className="bg-white border border-gray-200 rounded-xl px-5 py-4">
            <div className="flex justify-between items-center mb-3">
              <div className="h-4 bg-neutral5 rounded w-28"></div>
              <div className="h-6 bg-neutral5 rounded-full w-16"></div>
            </div>
            <div className="h-24 bg-neutral5 rounded-lg w-full"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !assignmentData) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-6">
        <p className="text-red-500">{error || "Data tidak ditemukan"}</p>
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="space-y-4">

        {/* ── HEADER ── */}
        <div className="bg-white border border-gray-200 rounded-xl px-5 py-4">
          <div className="flex items-start justify-between gap-4">
            {/* Left: icon + info */}
            <div className="flex items-start gap-4 flex-1 min-w-0">
              <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5">
                <svg className="w-6 h-6 text-blue-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                  <line x1="16" y1="13" x2="8" y2="13" />
                  <line x1="16" y1="17" x2="8" y2="17" />
                  <polyline points="10 9 9 9 8 9" />
                </svg>
              </div>

              <div className="flex-1 min-w-0">
                <h2 className="text-lg font-bold text-neutral1 mb-2 leading-tight">{assignmentData.title}</h2>

                {/* Dates row */}
                <div className="flex flex-wrap gap-x-5 gap-y-1 text-[13px] text-neutral2 mb-3">
                  {assignmentData.start_time && (
                    <span className="flex items-center gap-1.5">
                      <svg className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <rect x="3" y="4" width="18" height="18" rx="2" />
                        <line x1="16" y1="2" x2="16" y2="6" />
                        <line x1="8" y1="2" x2="8" y2="6" />
                        <line x1="3" y1="10" x2="21" y2="10" />
                      </svg>
                      Diberikan: {formatDateShort(assignmentData.start_time)}
                    </span>
                  )}
                  {assignmentData.end_time && (
                    <span className="flex items-center gap-1.5 text-amber-700">
                      <svg className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                        <circle cx="12" cy="12" r="10" />
                        <polyline points="12 6 12 12 16 14" />
                      </svg>
                      Deadline: {formatDateShort(assignmentData.end_time)}
                    </span>
                  )}
                </div>

                {/* Status + Countdown badges */}
                <div className="flex flex-wrap gap-2">
                  {isSubmitted ? (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-green-50 text-green-700 border border-green-200">
                      <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                      Sudah Dikumpulkan
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-red-50 text-red-600 border border-red-200 border-dashed">
                      <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="10" />
                        <line x1="12" y1="8" x2="12" y2="12" />
                        <line x1="12" y1="16" x2="12.01" y2="16" />
                      </svg>
                      Belum Dikumpulkan
                    </span>
                  )}

                  {!isSubmitted && timeLeft && (
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border ${
                      isOverdue ? "bg-gray-50 text-gray-500 border-gray-200" : "bg-amber-50 text-amber-700 border-amber-200"
                    }`}>
                      <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                        <circle cx="12" cy="12" r="10" />
                        <polyline points="12 6 12 12 16 14" />
                      </svg>
                      {timeLeft}
                    </span>
                  )}

                  {isSubmitted && isPendingGrading && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200">
                      <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="10" />
                        <polyline points="12 6 12 12 16 14" />
                      </svg>
                      Menunggu Dinilai
                    </span>
                  )}
                </div>

                {/* Edit button dipindahkan ke bawah (sebelah tombol submit) */}

                {/* Submitted at */}
                {isSubmitted && submittedAt && (
                  <p className="text-[12px] text-neutral3 mt-3 pt-3 border-t border-gray-100">
                    Terkumpul pada {formatDate(submittedAt)}
                  </p>
                )}
              </div>
            </div>

            {/* Right: score besar (hanya jika sudah dinilai) */}
            {isSubmitted && !isPendingGrading && (() => {
              const totalScoreVal = Number(submittedAnswers.reduce((sum, a) => sum + Number(a.score ?? 0), 0));
              return (
                <div className="text-right flex-shrink-0">
                  <div className="flex items-baseline justify-end gap-0.5">
                    <span className={`text-4xl font-bold ${getScoreColorClass(totalScoreVal)}`}>
                      {totalScoreVal}
                    </span>
                    <span className="text-xl text-neutral3">/ 100</span>
                  </div>
                  <p className="text-xs text-neutral3 mt-0.5">Sudah Dinilai</p>
                </div>
              );
            })()}
          </div>
        </div>

        {/* ── BUILDER FIELDS ── */}
        {(!assignmentData.builder_fields || assignmentData.builder_fields.length === 0) ? (
          <p className="text-neutral3 italic px-2">Belum ada instruksi tugas</p>
        ) : (
          [...assignmentData.builder_fields]
            .sort((a: any, b: any) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
            .map((block: any, index: number) => {

            // ── LOCKED FILE → Lampiran ──
            if (block.type === "file" && block.is_locked) {
              const { hasFile, fileName, fileUrl } = getLampiran(block);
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
                        <svg className="w-4 h-4 text-blue-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
                          <polyline points="14 2 14 8 20 8" />
                        </svg>
                      </div>
                      <span className="flex-1 text-[13px] font-medium text-gray-800 truncate">{fileName}</span>
                      <a href={fileUrl || "#"} target="_blank" rel="noopener noreferrer"
                        className="text-[13px] text-blue-600 font-medium flex items-center gap-1 hover:underline flex-shrink-0">
                        Lihat
                        <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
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
            }

            // ── LOCKED LONGTEXT → Penugasan ──
            if (block.type === "longtext" && block.is_locked) {
              return (
                <div key={block.id || index} className="border-l-4 border-blue-500 bg-white pl-4 pr-4 py-3 rounded-r-lg">
                  <p className="text-[11px] font-semibold tracking-widest text-blue-500 uppercase mb-1.5 m-0">Penugasan</p>
                  <p className="text-[14px] text-gray-800 leading-relaxed m-0 whitespace-pre-wrap">
                    {block.content || "Tidak ada instruksi"}
                  </p>
                </div>
              );
            }

            // ── UNLOCKED LONGTEXT → Jawaban essay ──
            if (block.type === "longtext" && !block.is_locked) {
              const canEdit = !isOverdue && (!isSubmitted || (isSubmitted && isEditMode));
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
                    {(block.points !== undefined && block.points !== null) && (
                      <span className="ml-auto text-[12px] font-medium bg-gray-50 border border-gray-200 rounded-full px-2.5 py-0.5 text-gray-500">
                        {isSubmitted && !isPendingGrading && !isEditMode ? (
                          <>
                            <span className={`font-semibold ${getScoreColorClass((Number(getSubmittedScore(block.id)) / (block.points || 1)) * 100)}`}>
                              {Number(getSubmittedScore(block.id))}
                            </span>
                            {` / ${block.points} poin`}
                          </>
                        ) : (
                          `${block.points} poin`
                        )}
                      </span>
                    )}
                  </div>
                  {canEdit ? (
                    <textarea
                      rows={4}
                      data-block-id={block.id}
                      defaultValue={isEditMode ? getSubmittedAnswer(block.id) : ""}
                      placeholder="Klik jawaban di sini..."
                      className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-[14px] text-gray-800 outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-100 resize-y bg-gray-50"
                    />
                  ) : (
                    <div className="w-full border border-gray-200 px-3 py-2.5 text-[14px] text-gray-800 bg-gray-50 rounded-lg min-h-[96px] whitespace-pre-wrap">
                      {getSubmittedAnswer(block.id) || <span className="text-gray-400 italic">Tidak ada jawaban</span>}
                    </div>
                  )}
                </div>
              );
            }

            // ── UNLOCKED FILE → Upload jawaban ──
            if ((block.type === "file" || block.type === "file_upload") && !block.is_locked) {
              const fileInputId = `file-input-${block.id || index}`;
              const blockKey = String(block.id || index);
              const canEdit = !isOverdue && (!isSubmitted || (isSubmitted && isEditMode));
              return (
                <div key={block.id || index} className="bg-white border border-gray-200 rounded-xl px-5 py-4">
                  <div className="flex items-center mb-3">
                    <p className="text-[11px] font-semibold tracking-widest text-gray-400 uppercase flex items-center gap-1.5 m-0">
                      <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
                        <polyline points="17 8 12 3 7 8" />
                        <line x1="12" y1="3" x2="12" y2="15" />
                      </svg>
                      Kirim Jawaban
                    </p>
                    {(block.points !== undefined && block.points !== null) && (
                      <span className="ml-auto text-[12px] font-medium bg-gray-50 border border-gray-200 rounded-full px-2.5 py-0.5 text-gray-500">
                        {isSubmitted && !isPendingGrading ? (
                          <>
                            <span className={`font-semibold ${getScoreColorClass((Number(getSubmittedScore(block.id)) / (block.points || 1)) * 100)}`}>
                              {Number(getSubmittedScore(block.id))}
                            </span>
                            {` / ${block.points} poin`}
                          </>
                        ) : (
                          `${block.points} poin`
                        )}
                      </span>
                    )}
                  </div>

                  {canEdit ? (
                    <>
                      <input type="file" id={fileInputId} className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) setUploadedFiles((prev) => ({ ...prev, [blockKey]: file }));
                        }}
                      />
                      <label htmlFor={fileInputId}
                        className="border-2 border-dashed border-gray-200 rounded-lg min-h-[100px] flex flex-col items-center justify-center cursor-pointer hover:bg-gray-50 transition-colors">
                        <svg className="w-6 h-6 text-gray-400 mb-1.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="16 16 12 12 8 16" />
                          <line x1="12" y1="12" x2="12" y2="21" />
                          <path d="M20.39 18.39A5 5 0 0018 9h-1.26A8 8 0 103 16.3" />
                        </svg>
                        <p className="text-[13px] text-gray-500">Seret & Lepaskan file di sini</p>
                        <span className="text-[12px] text-gray-400">atau klik untuk memilih file</span>
                      </label>
                      {uploadedFiles[blockKey] && (
                        <div className="mt-2 flex items-center gap-2 bg-gray-50 rounded-lg px-3 py-2">
                          <svg className="w-7 h-7 text-blue-400 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
                            <polyline points="14 2 14 8 20 8" />
                          </svg>
                          <span className="text-[13px] text-gray-700 truncate flex-1">{uploadedFiles[blockKey]?.name}</span>
                          <button type="button" onClick={() => setUploadedFiles((prev) => ({ ...prev, [blockKey]: null }))}
                            className="text-gray-400 hover:text-gray-600 transition-colors">
                            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <line x1="18" y1="6" x2="6" y2="18" />
                              <line x1="6" y1="6" x2="18" y2="18" />
                            </svg>
                          </button>
                        </div>
                      )}
                    </>
                  ) : (() => {
                    const submittedRaw = getSubmittedAnswer(block.id);
                    const parsed = parseFileValue(submittedRaw);
                    return parsed.hasFile && parsed.fileUrl ? (
                      <div className="flex items-center gap-2.5 bg-gray-50 rounded-lg px-3 py-2">
                        <div className="w-8 h-8 bg-green-100 rounded-md flex items-center justify-center flex-shrink-0">
                          <svg className="w-4 h-4 text-green-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                        </div>
                        <span className="flex-1 text-[13px] text-gray-700 truncate">{parsed.fileName}</span>
                        <a href={parsed.fileUrl} target="_blank" rel="noopener noreferrer"
                          className="text-[13px] text-blue-600 font-medium flex items-center gap-1 hover:underline flex-shrink-0">
                          Lihat
                          <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6" />
                            <polyline points="15 3 21 3 21 9" />
                            <line x1="10" y1="14" x2="21" y2="3" />
                          </svg>
                        </a>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2.5 bg-gray-50 rounded-lg px-3 py-2">
                        <div className="w-8 h-8 bg-red-100 rounded-md flex items-center justify-center flex-shrink-0">
                          <svg className="w-4 h-4 text-red-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <circle cx="12" cy="12" r="10" />
                            <line x1="12" y1="8" x2="12" y2="12" />
                            <line x1="12" y1="16" x2="12.01" y2="16" />
                          </svg>
                        </div>
                        <span className="text-[13px] text-red-600 font-medium">Tidak ada file yang dikumpulkan</span>
                      </div>
                    );
                  })()}
                </div>
              );
            }

            return null;
          })
        )}

        {/* ── SUBMIT / EDIT / UPDATE BUTTON ── */}
        {assignmentData?.builder_fields && assignmentData.builder_fields.length > 0 && (
          <div className="flex justify-end items-center gap-3">
            {/* Tombol Edit Jawaban - di bawah, hanya muncul saat sudah submit & belum overdue */}
            {isSubmitted && !isOverdue && !isEditMode && (
              <button
                onClick={() => setIsEditMode(true)}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg font-medium bg-white text-blue-600 border border-blue-600 hover:bg-blue-50 transition-colors"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
                  <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
                </svg>
                Edit Jawaban
              </button>
            )}

            {/* Tombol Batal Edit - saat dalam mode edit */}
            {isSubmitted && !isOverdue && isEditMode && (
              <button
                onClick={() => setIsEditMode(false)}
                disabled={isSubmitting}
                className="px-5 py-2.5 rounded-lg font-medium bg-white text-gray-700 border border-gray-300 hover:bg-gray-50 transition-colors disabled:opacity-50"
              >
                Batal
              </button>
            )}

            {/* Tombol submit (pertama kali) atau perbarui (mode edit) */}
            {((!isSubmitted) || (isSubmitted && isEditMode)) && (
              <button
                onClick={() => {
                  if (isOverdue) return;
                  setShowSubmitConfirm(true);
                }}
                disabled={isSubmitting || isOverdue}
                className={`px-6 py-2.5 rounded-lg font-medium text-white transition-colors ${
                  isSubmitting || isOverdue ? "bg-gray-400 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700"
                }`}
              >
                {isSubmitting ? "Mengirim..." : isEditMode ? "Perbarui Jawaban" : "Kumpulkan Tugas"}
              </button>
            )}
          </div>
        )}
      </div>

      <ConfirmModal
        isOpen={showSubmitConfirm}
        onClose={() => setShowSubmitConfirm(false)}
        title="Konfirmasi Pengiriman"
        message="Apakah Anda yakin ingin mengumpulkan tugas ini?"
        subMessage="Pastikan semua berkas dan jawaban Anda sudah benar."
        cancelText="Periksa Lagi"
        confirmText="Ya, Kirim Sekarang"
        isLoading={isSubmitting}
        onConfirm={async () => {
          setShowSubmitConfirm(false);
          await handleSubmit();
          setIsEditMode(false);
        }}
      />

      <ToastContainer position="top-right" autoClose={3000} />
    </div>
  );
};

export default StudentClassroomTaskDetailPage;