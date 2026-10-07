"use client";

import { useParams, useRouter, useSearchParams } from "next/navigation";
import React, { useCallback, useEffect, useState } from "react";
import "react-toastify/dist/ReactToastify.css";
import { toast, ToastContainer } from "react-toastify";

import {
  getSubmissionsAssistant,
  getAssignmentDetailAssistant,
  gradeSubmissionByFieldsAssistant,
} from "@/app/api/penugasan";
import { getApiErrorMessage, getApiSuccessMessage } from "@/app/lib/apiErrors";
import { parseFileValue } from "@/app/lib/formatFile";

export default function PenilaianTugasDetail() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();

  const submissionId = String(params["submissionId"]);
  const idClassroom = searchParams.get("idClassroom") || "";
  const idAssignment = searchParams.get("idAssignment") || "";

  const [submissionData, setSubmissionData] = useState<any>(null);
  const [builderFields, setBuilderFields] = useState<any[]>([]);
  const [scores, setScores] = useState<Record<number, number>>({});
  const [isSaving, setIsSaving] = useState(false);
  const [totalScore, setTotalScore] = useState<string>("0.00");
  const [loading, setLoading] = useState(true);

  const fetchDetail = useCallback(async () => {
    try {
      const [assignmentRes, submissionsRes]: any[] = await Promise.all([
        getAssignmentDetailAssistant(idClassroom, idAssignment),
        getSubmissionsAssistant(idClassroom, idAssignment),
      ]);

      // Builder fields dari assignment detail
      const assignmentData = assignmentRes.data?.data ?? assignmentRes.data;
      setBuilderFields(assignmentData?.builder_fields || []);

      // Cari submission yang sesuai
      // V3 API: response.data.students adalah array semua mahasiswa
      const students = submissionsRes.data?.students ?? submissionsRes.data?.data?.students ?? [];
      const found = students.find((s: any) => s.id === Number(submissionId));

      if (found) {
        setSubmissionData(found);
        setTotalScore(found.total_score ?? "0.00");

        // Pre-fill scores dari existing answers
        const initialScores: Record<number, number> = {};
        (found.answers || []).forEach((ans: any) => {
          initialScores[ans.builder_field_id] = ans.score != null ? Number(ans.score) : 0;
        });
        setScores(initialScores);
      }
    } catch (error: any) {
      
      toast.error(getApiErrorMessage(error, "Gagal memuat data."));
    } finally {
      setLoading(false);
    }
  }, [idClassroom, idAssignment, submissionId]);

  useEffect(() => {
    fetchDetail();
  }, [fetchDetail]);

  const getAnswerForField = (builderFieldId: number) =>
    submissionData?.answers?.find((a: any) => a.builder_field_id === builderFieldId);

  const handleScoreChange = (builderFieldId: number, value: number) => {
    setScores((prev) => ({ ...prev, [builderFieldId]: value }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const scorePayload = Object.entries(scores).map(([builderFieldId, score]) => ({
        builder_field_id: Number(builderFieldId),
        score: Number(score),
      }));

      const response: any = await gradeSubmissionByFieldsAssistant(
        idClassroom,
        idAssignment,
        submissionId,
        scorePayload
      );

      const newTotal =
        response?.data?.data?.total_score ?? response?.data?.total_score;
      if (newTotal != null) {
        setTotalScore(String(newTotal));
      }

      toast.success(getApiSuccessMessage(response, "Berhasil menyimpan nilai!"));
    } catch (error: any) {
      
      toast.error(getApiErrorMessage(error, "Gagal menyimpan nilai."));
    } finally {
      setIsSaving(false);
    }
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) return "-";
    return new Date(dateStr).toLocaleString("id-ID", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "Asia/Jakarta",
    });
  };

  const getScoreColorClass = (score: number) => {
    if (score > 70) return "text-green-600";
    if (score >= 55) return "text-gray-900";
    return "text-red-600";
  };

  if (loading) {
    return (
      <div className="max-full mx-auto py-6 pb-28 space-y-4 animate-pulse">
        {/* Header Card Skeleton */}
        <div className="bg-white rounded-xl border border-neutral4 p-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gray-200 rounded-full shrink-0"></div>
            <div className="space-y-1.5 min-w-0">
              <div className="w-44 h-5 bg-gray-200 rounded"></div>
              <div className="w-32 h-3.5 bg-gray-200 rounded"></div>
            </div>
          </div>
          <div className="flex items-baseline gap-1 shrink-0">
            <div className="w-10 h-8 bg-gray-200 rounded"></div>
            <div className="w-8 h-4 bg-gray-200 rounded"></div>
          </div>
        </div>

        {/* Builder Field Cards Skeleton 1 - File Upload */}
        <div className="bg-white border border-gray-200 rounded-xl px-5 py-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="w-32 h-4 bg-gray-200 rounded"></div>
            <div className="w-24 h-5 bg-gray-200 rounded-full"></div>
          </div>
          <div className="flex items-center gap-2.5 bg-gray-50 rounded-lg px-3 py-3">
            <div className="w-8 h-8 bg-gray-200 rounded-md shrink-0"></div>
            <div className="w-48 h-4 bg-gray-200 rounded"></div>
            <div className="ml-auto w-12 h-4 bg-gray-200 rounded"></div>
          </div>
          <div className="flex items-center gap-3 pt-3 border-t border-gray-100">
            <div className="w-10 h-4 bg-gray-200 rounded"></div>
            <div className="w-16 h-8 bg-gray-200 rounded-lg"></div>
            <div className="w-16 h-4 bg-gray-200 rounded"></div>
          </div>
        </div>

        {/* Builder Field Cards Skeleton 2 - Essay Answer */}
        <div className="bg-white border border-gray-200 rounded-xl px-5 py-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="w-24 h-4 bg-gray-200 rounded"></div>
            <div className="w-24 h-5 bg-gray-200 rounded-full"></div>
          </div>
          <div className="w-full h-24 bg-gray-50 border border-gray-200 rounded-lg p-3 space-y-2">
            <div className="w-3/4 h-4 bg-gray-200 rounded"></div>
            <div className="w-1/2 h-4 bg-gray-200 rounded"></div>
          </div>
          <div className="flex items-center gap-3 pt-3 border-t border-gray-100">
            <div className="w-10 h-4 bg-gray-200 rounded"></div>
            <div className="w-16 h-8 bg-gray-200 rounded-lg"></div>
            <div className="w-16 h-4 bg-gray-200 rounded"></div>
          </div>
        </div>

        {/* Fixed Bottom Bar Skeleton */}
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-6 py-4 flex justify-end z-10">
          <div className="w-32 h-10 bg-gray-200 rounded-lg"></div>
        </div>
      </div>
    );
  }

  if (!submissionData) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-6">
        <p className="text-red-500">Data submission tidak ditemukan.</p>
      </div>
    );
  }

  const studentName = submissionData.student_name || "Mahasiswa";
  const initials = studentName
    .split(" ")
    .map((n: string) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="max-full mx-auto py-6 pb-28 space-y-4">
      {/* Header Card */}
      <div className="bg-white rounded-xl border border-neutral4 p-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-sm font-bold text-blue-600 shrink-0">
            {initials}
          </div>
          <div className="min-w-0">
            <div className="text-base font-semibold text-neutral1 truncate">{studentName}</div>
            <div className="flex items-center gap-1.5 text-xs text-neutral3 mt-0.5">
              <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
              {formatDate(submissionData.updated_at || submissionData.submitted_at)}
            </div>
          </div>
        </div>
        <div className="text-right flex-shrink-0">
          <div className="flex items-baseline justify-end gap-0.5">
            <span className={`text-4xl font-bold ${getScoreColorClass(Number(totalScore))}`}>
              {Number(totalScore)}
            </span>
            <span className="text-xl text-neutral3">/ 100</span>
          </div>
          <p className="text-xs text-neutral3 mt-0.5">Sudah Dinilai</p>
        </div>
      </div>

      {/* Builder Fields */}
      {builderFields.map((field: any) => {
        const answer = getAnswerForField(field.id);

        // ── LOCKED FILE → Lampiran ketentuan soal ──
        if (field.is_locked && (field.type === "file" || field.type === "file_upload")) {
          const parsed = parseFileValue(field.file_url || field.content);
          const fileName = field.file_name || parsed.fileName;
          const fileUrl = field.file_url || parsed.fileUrl;
          return (
            <div key={field.id} className="bg-white border border-gray-200 rounded-xl px-5 py-4">
              <p className="text-[11px] font-semibold tracking-widest text-gray-400 uppercase mb-2.5 flex items-center gap-1.5">
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21.44 11.05l-9.19 9.19a6 6 0 01-8.49-8.49l9.19-9.19a4 4 0 015.66 5.66l-9.2 9.19a2 2 0 01-2.83-2.83l8.49-8.48" />
                </svg>
                Lampiran
              </p>
              {fileUrl ? (
                <div className="flex items-center gap-2.5 bg-gray-50 rounded-lg px-3 py-2">
                  <div className="w-8 h-8 bg-blue-100 rounded-md flex items-center justify-center flex-shrink-0">
                    <svg className="w-4 h-4 text-blue-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
                      <polyline points="14 2 14 8 20 8" />
                    </svg>
                  </div>
                  <span className="flex-1 text-[13px] font-medium text-gray-800 truncate">{fileName || "File lampiran"}</span>
                  <a href={fileUrl} target="_blank" rel="noopener noreferrer"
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
                  <span className="text-[13px] text-gray-400">Belum ada file ketentuan</span>
                </div>
              )}
            </div>
          );
        }

        // ── LOCKED LONGTEXT → Instruksi/Penugasan ──
        if (field.is_locked && field.type === "longtext") {
          return (
            <div key={field.id} className="border-l-4 border-blue-500 bg-white pl-4 pr-4 py-3 rounded-r-lg">
              <p className="text-[11px] font-semibold tracking-widest text-blue-500 uppercase mb-1.5 m-0">
                Penugasan
              </p>
              <p className="text-[14px] text-gray-800 leading-relaxed m-0 whitespace-pre-wrap">
                {field.content || "Tidak ada instruksi"}
              </p>
            </div>
          );
        }

        // ── UNLOCKED FILE → Upload jawaban siswa ──
        if (!field.is_locked && (field.type === "file" || field.type === "file_upload")) {
          const parsed = parseFileValue(answer?.value_text);
          const fileUrl = parsed.fileUrl;
          const fileName = parsed.fileName;
          return (
            <div key={field.id} className="bg-white border border-gray-200 rounded-xl px-5 py-4">
              <div className="flex items-center mb-3">
                <p className="text-[11px] font-semibold tracking-widest text-gray-400 uppercase flex items-center gap-1.5 m-0">
                  <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
                    <polyline points="17 8 12 3 7 8" />
                    <line x1="12" y1="3" x2="12" y2="15" />
                  </svg>
                  Upload Jawaban
                </p>
                <span className="ml-auto text-[12px] font-medium bg-gray-50 border border-gray-200 rounded-full px-2.5 py-0.5 text-gray-500">
                  {scores[field.id] ?? 0} / {field.points || 0} poin
                </span>
              </div>
              {fileUrl ? (
                <div className="flex items-center gap-2.5 bg-gray-50 rounded-lg px-3 py-2 mb-3">
                  <div className="w-8 h-8 bg-blue-100 rounded-md flex items-center justify-center flex-shrink-0">
                    <svg className="w-4 h-4 text-blue-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
                      <polyline points="14 2 14 8 20 8" />
                    </svg>
                  </div>
                  <span className="flex-1 text-[13px] font-medium text-gray-800 truncate">{fileName || "File jawaban"}</span>
                  <a href={fileUrl} target="_blank" rel="noopener noreferrer"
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
                <div className="flex items-center gap-2.5 bg-gray-50 rounded-lg px-3 py-2 mb-3">
                  <span className="text-[13px] text-gray-400 italic">Tidak ada file jawaban</span>
                </div>
              )}
              <div className="flex items-center gap-3 pt-3 border-t border-gray-100">
                <span className="text-sm font-medium text-neutral2">Nilai:</span>
                <input
                  type="number"
                  min="0"
                  max={field.points || 100}
                  value={scores[field.id] ?? 0}
                  onChange={(e) => handleScoreChange(field.id, parseInt(e.target.value) || 0)}
                  className="w-16 px-2 py-1.5 border-2 border-blue-400 rounded-lg text-sm font-bold text-blue-700 text-center focus:outline-none focus:border-blue-500"
                />
                <span className="text-sm text-neutral3">/ {field.points || 0} poin</span>
              </div>
            </div>
          );
        }

        // ── UNLOCKED LONGTEXT → Jawaban essay siswa ──
        if (!field.is_locked && field.type === "longtext") {
          return (
            <div key={field.id} className="bg-white border border-gray-200 rounded-xl px-5 py-4">
              <div className="flex items-center mb-3">
                <p className="text-[11px] font-semibold tracking-widest text-gray-400 uppercase flex items-center gap-1.5 m-0">
                  <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
                    <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
                  </svg>
                  Jawaban
                </p>
                <span className="ml-auto text-[12px] font-medium bg-gray-50 border border-gray-200 rounded-full px-2.5 py-0.5 text-gray-500">
                  {scores[field.id] ?? 0} / {field.points || 0} poin
                </span>
              </div>
              <div className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-[14px] text-gray-800 bg-gray-50 min-h-[96px] whitespace-pre-wrap mb-3">
                {answer?.value_text || <span className="text-gray-400 italic">Tidak ada jawaban</span>}
              </div>
              <div className="flex items-center gap-3 pt-3 border-t border-gray-100">
                <span className="text-sm font-medium text-neutral2">Nilai:</span>
                <input
                  type="number"
                  min="0"
                  max={field.points || 100}
                  value={scores[field.id] ?? 0}
                  onChange={(e) => handleScoreChange(field.id, parseInt(e.target.value) || 0)}
                  className="w-16 px-2 py-1.5 border-2 border-blue-400 rounded-lg text-sm font-bold text-blue-700 text-center focus:outline-none focus:border-blue-500"
                />
                <span className="text-sm text-neutral3">/ {field.points || 0} poin</span>
              </div>
            </div>
          );
        }

        return null;
      })}

      {/* Simpan Nilai - Fixed Bottom */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-6 py-4 flex justify-end z-10">
        <button
          onClick={handleSave}
          disabled={isSaving}
          className={`flex items-center gap-2 px-6 py-2.5 rounded-lg font-medium text-white transition-colors ${
            isSaving ? "bg-gray-400 cursor-not-allowed" : "bg-primary1 hover:bg-primary2"
          }`}
        >
          {isSaving ? (
            <>
              <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" className="opacity-25" />
                <path d="M21 12a9 9 0 00-9-9" strokeLinecap="round" className="opacity-75" />
              </svg>
              Menyimpan...
            </>
          ) : (
            <>
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z" />
                <polyline points="17 21 17 13 7 13 7 21" />
                <polyline points="7 3 7 8 15 8" />
              </svg>
              Simpan Nilai
            </>
          )}
        </button>
      </div>

      <ToastContainer position="top-right" autoClose={3000} />
    </div>
  );
}