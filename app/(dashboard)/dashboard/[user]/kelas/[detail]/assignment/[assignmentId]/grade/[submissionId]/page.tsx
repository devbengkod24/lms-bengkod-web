"use client";

import { useSearchParams, useParams } from "next/navigation";
import React, { useState, useEffect } from "react";
import { createRequest } from "@/app/api/request";
import { gradeSubmission, isManualGradingField } from "@/app/api/kursus";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { getApiErrorMessage } from "@/app/lib/apiErrors";
import { parseFileValue } from "@/app/lib/formatFile";

export default function QuizGradePage() {
  const params = useParams();
  const assignmentId = params.assignmentId as string;
  const submissionId = params.submissionId as string;
  const searchParams = useSearchParams();

  const courseId = searchParams.get("courseId") || "";
  const itemType = searchParams.get("type") || "section";

  const [questions, setQuestions] = useState<Record<number, any>>({});
  const [submissionData, setSubmissionData] = useState<any>(null);
  const [scores, setScores] = useState<Record<number, number>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!courseId || !assignmentId) return;

    const fetchBoth = async () => {
      const [quizRes, submissionRes] = await Promise.all([
        createRequest(`/api/v3/courses/${courseId}/${itemType}/${assignmentId}`),
        createRequest(`/api/v3/courses/${courseId}/${itemType}/${assignmentId}/submissions`),
      ]);

      // Build questions map from quiz structure
      const quizData = (quizRes as any).data || quizRes;
      const builderFields = quizData.builder_fields || [];
      const questionsMap: Record<number, any> = {};
      builderFields.forEach((f: any) => {
        questionsMap[f.id] = f;
      });
      setQuestions(questionsMap);

      // Find this student's submission
      const allSubmissions = (submissionRes as any).data?.submissions || (submissionRes as any).submissions || [];
      const mySubmission = allSubmissions.find((s: any) => String(s.id) === String(submissionId));
      setSubmissionData(mySubmission || null);

      if (mySubmission?.answers) {
        const initialScores: Record<number, number> = {};
        mySubmission.answers.forEach((a: any) => {
          initialScores[a.builder_field_id] = Number(a.score) || 0;
        });
        setScores(initialScores);
      }
    };

    fetchBoth().catch(() => {}).finally(() => setLoading(false));
  }, [courseId, itemType, assignmentId, submissionId]);

  const getQuestionAnswer = (builderFieldId: number) =>
    submissionData?.answers?.find((a: any) => a.builder_field_id === builderFieldId);

  const handleScoreChange = (builderFieldId: number, value: number) => {
    setScores((prev) => ({ ...prev, [builderFieldId]: value }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      // Hanya field manual yang punya jawaban; field otomatis tidak dikirim.
      const manualScores = Object.values(questions)
        .filter((q) => !(q.is_locked ?? true) && isManualGradingField(q) && getQuestionAnswer(q.id))
        .map((q) => ({ builder_field_id: Number(q.id), score: scores[q.id] ?? 0 }));
      const totalScore = await gradeSubmission(submissionId, manualScores);

      if (totalScore !== null) {
        setSubmissionData((prev: any) => ({ ...prev, total_score: totalScore }));
      }
      toast.success("Nilai berhasil disimpan");
    } catch (err: any) {
      toast.error(getApiErrorMessage(err, "Gagal menyimpan nilai"));
    } finally {
      setSaving(false);
    }
  };

  const formatSubmittedAt = (dateStr: string) => {
    if (!dateStr) return "-";
    return new Date(dateStr).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Jakarta" });
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-6 py-6 space-y-6 animate-pulse">
        {/* Header Card Skeleton */}
        <div className="bg-white rounded-xl border border-neutral4 p-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gray-200 rounded-full shrink-0"></div>
            <div className="space-y-2">
              <div className="w-48 h-5 bg-gray-200 rounded"></div>
              <div className="w-32 h-3.5 bg-gray-200 rounded"></div>
            </div>
          </div>
          <div className="w-16 h-8 bg-gray-200 rounded"></div>
        </div>

        {/* Builder Field Cards Skeleton */}
        <div className="bg-white border border-gray-200 rounded-xl px-5 py-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="w-32 h-4 bg-gray-200 rounded"></div>
            <div className="w-20 h-5 bg-gray-200 rounded-full"></div>
          </div>
          <div className="w-full h-12 bg-gray-100 rounded-lg"></div>
          <div className="flex items-center gap-3 pt-3 border-t border-gray-100">
            <div className="w-10 h-4 bg-gray-200 rounded"></div>
            <div className="w-16 h-8 bg-gray-200 rounded-lg"></div>
            <div className="w-16 h-4 bg-gray-200 rounded"></div>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl px-5 py-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="w-28 h-4 bg-gray-200 rounded"></div>
            <div className="w-20 h-5 bg-gray-200 rounded-full"></div>
          </div>
          <div className="w-full h-24 bg-gray-100 rounded-lg"></div>
          <div className="flex items-center gap-3 pt-3 border-t border-gray-100">
            <div className="w-10 h-4 bg-gray-200 rounded"></div>
            <div className="w-16 h-8 bg-gray-200 rounded-lg"></div>
            <div className="w-16 h-4 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!submissionData) {
    return (
      <div className="flex items-center justify-center min-h-[200px]">
        <span className="text-slate-400">Data submission tidak ditemukan</span>
      </div>
    );
  }

  const questionList = Object.values(questions);
  const studentName = (submissionData as any).student_name || submissionData.student?.name || "Mahasiswa";
  const totalScore = Number((submissionData as any).total_score ?? 0);

  const initials = studentName
    .split(" ")
    .map((n: string) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const totalScoreDisplay = totalScore;
  const totalMaxDisplay = 100;

  return (
    <div className="max-full mx-auto py-6 space-y-6">
      {/* Student Info Card */}
      <div className="bg-white rounded-xl border border-neutral4 p-4 flex items-center justify-between gap-4">
        {/* Left: initials avatar + name + date */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-sm font-bold text-blue-600 shrink-0">
            {initials}
          </div>
          <div className="min-w-0">
            <div className="text-base font-semibold text-neutral1 truncate">{studentName}</div>
            <div className="flex items-center gap-1.5 text-xs text-neutral3">
              <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
              {formatSubmittedAt(submissionData.updated_at || submissionData.last_attempted_at || submissionData.attempted_at || submissionData.submitted_at)}
            </div>
          </div>
        </div>
        {/* Right: score */}
        <div className="flex items-baseline gap-1 shrink-0">
          <span className="text-4xl font-bold text-green-600">{totalScoreDisplay}</span>
          <span className="text-sm text-neutral3">/ {totalMaxDisplay}</span>
        </div>
      </div>

      {/* Questions */}
      {questionList.map((q: any) => {
        const answer = getQuestionAnswer(q.id);
        const isLocked = q.is_locked ?? true;

        // LOCKED = instruksi/soal
        if (isLocked) {
          // locked file = lampiran ketentuan soal
          if (q.type === "file" || q.type === "file_upload") {
            const parsed = parseFileValue(q.file_url || q.content);
            const fileName = q.file_name || parsed.fileName;
            const fileUrl = q.file_url || parsed.fileUrl;
            return (
              <div key={q.id} className="bg-white border border-gray-200 rounded-xl px-5 py-4">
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

          // locked longtext / default = penugasan / instruksi
          return (
            <div key={q.id} className="border-l-4 border-blue-500 bg-white pl-4 pr-4 py-3 rounded-r-lg">
              <p className="text-[11px] font-semibold tracking-widest text-blue-500 uppercase mb-1.5 m-0">
                Penugasan
              </p>
              <p className="text-[14px] text-gray-800 leading-relaxed m-0 whitespace-pre-wrap">
                {q.content || "Tidak ada instruksi"}
              </p>
            </div>
          );
        }

        // UNLOCKED longtext = jawaban essay siswa → tampil + input nilai
        if (q.type === "longtext") {
          return (
            <div key={q.id} className="bg-white border border-gray-200 rounded-xl px-5 py-4">
              <div className="flex items-center mb-3">
                <p className="text-[11px] font-semibold tracking-widest text-gray-400 uppercase flex items-center gap-1.5 m-0">
                  <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
                    <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
                  </svg>
                  Jawaban
                </p>
                <span className="ml-auto text-[12px] font-medium bg-gray-50 border border-gray-200 rounded-full px-2.5 py-0.5 text-gray-500">
                  {scores[q.id] ?? 0} / {q.points || 0} poin
                </span>
              </div>
              <div className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-[14px] text-gray-800 bg-gray-50 min-h-[96px] whitespace-pre-wrap mb-3">
                {answer?.value_text || <span className="text-gray-400 italic">Tidak ada jawaban</span>}
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium text-neutral2">Nilai:</span>
                <input
                  type="number"
                  min="0"
                  max={q.points || 0}
                  value={scores[q.id] || 0}
                  disabled={!answer}
                  onChange={(e) => handleScoreChange(q.id, parseInt(e.target.value) || 0)}
                  className="w-16 px-2 py-1.5 border-2 border-blue-400 rounded-lg text-sm font-bold text-blue-700 text-center focus:outline-none focus:border-blue-500"
                />
                <span className="text-sm text-neutral3">/ {q.points || 0} poin</span>
              </div>
            </div>
          );
        }

        // UNLOCKED file = upload jawaban siswa → tampil file + input nilai
        if (q.type === "file" || q.type === "file_upload") {
          const parsed = parseFileValue(answer?.value_text);
          const fileUrl = parsed.fileUrl;
          const fileName = parsed.fileName;
          return (
            <div key={q.id} className="bg-white border border-gray-200 rounded-xl px-5 py-4">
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
                  {scores[q.id] ?? 0} / {q.points || 0} poin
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
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium text-neutral2">Nilai:</span>
                <input
                  type="number"
                  min="0"
                  max={q.points || 0}
                  value={scores[q.id] || 0}
                  disabled={!answer}
                  onChange={(e) => handleScoreChange(q.id, parseInt(e.target.value) || 0)}
                  className="w-16 px-2 py-1.5 border-2 border-blue-400 rounded-lg text-sm font-bold text-blue-700 text-center focus:outline-none focus:border-blue-500"
                />
                <span className="text-sm text-neutral3">/ {q.points || 0} poin</span>
              </div>
            </div>
          );
        }

        return null;
      })}

      {/* Save Button */}
      <div className="flex justify-end">
        <button
          onClick={handleSave}
          disabled={saving}
          className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white px-6 py-2.5 rounded-lg font-medium text-sm transition-all flex items-center gap-2"
        >
          {saving ? (
            <>
              <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Menyimpan...
            </>
          ) : (
            <>
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
                <polyline points="17 21 17 13 7 13 7 21" />
                <polyline points="7 3 7 8 15 8" />
              </svg>
              Simpan Nilai
            </>
          )}
        </button>
      </div>

      {/* Success Toast */}
      <ToastContainer />
    </div>
  );
}