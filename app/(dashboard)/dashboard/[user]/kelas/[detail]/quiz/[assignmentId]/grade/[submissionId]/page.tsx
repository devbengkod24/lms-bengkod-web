"use client";

import { useSearchParams, useParams } from "next/navigation";
import React, { useState, useEffect } from "react";
import { createRequest, createPutRequest } from "@/app/api/request";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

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

    fetchBoth().catch((err) => console.error("Failed to fetch:", err)).finally(() => setLoading(false));
  }, [courseId, itemType, assignmentId, submissionId]);

  const isManualQuestion = (q: any) =>
    q.type === "longtext" || q.type === "essay" || q.field_type === "longtext" || q.field_type === "essay";

  const getQuestionAnswer = (builderFieldId: number) =>
    submissionData?.answers?.find((a: any) => a.builder_field_id === builderFieldId);

  const handleScoreChange = (builderFieldId: number, value: number) => {
    setScores((prev) => ({ ...prev, [builderFieldId]: value }));
  };

  const handleSave = async () => {
    setSaving(true);
    let newTotalScore = Number(submissionData?.total_score) || 0;
    try {
      // Submit score only for manual graded questions (longtext/essay)
      for (const [builderFieldId, score] of Object.entries(scores)) {
        const q = questions[Number(builderFieldId)];
        if (q && isManualQuestion(q)) {
          const res: any = await createPutRequest(
            `/api/v3/assistant/assistant-submissions/${submissionId}/grade`,
            { builder_field_id: Number(builderFieldId), score }
          );
          const returnedScore = res?.data?.total_score ?? res?.total_score;
          if (typeof returnedScore === "number") {
            newTotalScore = returnedScore;
            setSubmissionData((prev: any) => {
              const updated = { ...prev };
              updated.total_score = returnedScore;
              // Also update individual answer score
              if (updated.answers) {
                updated.answers = updated.answers.map((a: any) =>
                  String(a.builder_field_id) === String(builderFieldId)
                    ? { ...a, score }
                    : a
                );
              }
              return updated;
            });
          }
        }
      }
      toast.success("Nilai berhasil disimpan");
    } catch (err) {
      console.error("Failed to save scores:", err);
    } finally {
      setSaving(false);
    }
  };

  const formatSubmittedAt = (dateStr: string) => {
    if (!dateStr) return "-";
    return new Date(dateStr).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[200px]">
        <span className="text-slate-400">Memuat...</span>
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
  const hasManualGrading = questionList.some((q: any) => q.type === "longtext" || q.type === "essay");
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
    <div className="max-w-6xl mx-auto px-6 py-6 space-y-6">
      {/* Student Info Card - compact single row */}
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
                <line x1="3" y1="10" x2="21" y2="10" />ko
              </svg>
              {formatSubmittedAt(submissionData.submitted_at)}
            </div>
          </div>
        </div>
        {/* Right: score */}
        <div className="flex items-baseline gap-1 shrink-0">
          <span className="text-2xl font-bold text-neutral1">{totalScoreDisplay}</span>
          <span className="text-sm text-neutral3">/ {totalMaxDisplay}</span>
        </div>
      </div>

      {/* Questions */}
      <div className="space-y-5">
        {questionList.map((q: any, index: number) => {
          const answer = getQuestionAnswer(q.id);
          const isManual = isManualQuestion(q);
          const qType = q.type || "single";

          return (
            <div key={q.id} className="bg-white rounded-xl p-2">
              {/* Question header */}
              <div className="flex items-baseline justify-between gap-2 mb-3">
                <div className="flex items-baseline gap-2">
                  <span className="text-base font-medium text-neutral1">
                    {index + 1}. {q.content || "Pertanyaan"}
                  </span>
                  <span className="text-xs text-neutral3">· {answer?.score || "0"} poin</span>
                </div>
                {(q.type === "single" || q.type === "multiple" || q.type === "shorttext" || q.type === "number") && (
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${Number(answer?.score || 0) > 0 ? "bg-blue-100 text-blue-600" : "bg-red-100 text-red-600"}`}>
                    {Number(answer?.score || 0) > 0 ? "Benar" : "Salah"}
                  </span>
                )}
              </div>

              {/* Auto graded: single choice */}
              {qType === "single" && q.options && (
                <div className="space-y-1">
                  {q.options
                    .slice()
                    .sort((a: any, b: any) => (a.sort_order || 0) - (b.sort_order || 0))
                    .map((opt: any) => {
                      const isStudentAnswer = answer?.value_text === opt.label;
                      const isCorrectOption = opt.is_correct === true;
                      const isCorrect = isStudentAnswer && isCorrectOption;
                      const isWrong = isStudentAnswer && !isCorrectOption;
                      return (
                        <div
                          key={opt.id}
                          className={`flex items-center gap-2 p-2 rounded-lg border ${
                            isCorrect
                              ? "border-blue-500 bg-blue-50"
                              : isWrong
                              ? "border-neutral4 bg-neutral5"
                              : isCorrectOption
                              ? "border-neutral4"
                              : "border-neutral4"
                          }`}
                        >
                          <div
                            className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 ${
                              isCorrect
                                ? "bg-blue-500 text-white"
                                : isWrong
                                ? "bg-red-500 text-white"
                                : "border-2 border-neutral4"
                            }`}
                          >
                            {isCorrect && (
                              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                                <polyline points="20 6 9 17 4 12" />
                              </svg>
                            )}
                            {isWrong && (
                              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                                <line x1="18" y1="6" x2="6" y2="18" />
                                <line x1="6" y1="6" x2="18" y2="18" />
                              </svg>
                            )}
                          </div>
                          <span className="text-sm text-neutral1">{opt.label}</span>
                          {isCorrect && (
                            <span className="ml-auto text-xs text-blue-600 font-medium">Jawaban Benar</span>
                          )}
                          {isCorrectOption && !isStudentAnswer && (
                            <span className="ml-auto text-xs text-blue-600 font-medium">Jawaban Benar</span>
                          )}
                        </div>
                      );
                    })}
                </div>
              )}

              {/* Auto graded: multiple choice */}
              {qType === "multiple" && q.options && (
                <div className="space-y-1">
                  {q.options
                    .slice()
                    .sort((a: any, b: any) => (a.sort_order || 0) - (b.sort_order || 0))
                    .map((opt: any) => {
                      const studentAnswers = answer?.value_text ? answer.value_text.split(", ").map((a: string) => a.trim()) : [];
                      const isStudentAnswer = studentAnswers.includes(opt.label);
                      const isCorrectOption = opt.is_correct === true;
                      const isCorrect = isStudentAnswer && isCorrectOption;
                      const isWrong = isStudentAnswer && !isCorrectOption;
                      return (
                        <div
                          key={opt.id}
                          className={`flex items-center gap-2 p-2 rounded-lg border ${
                            isCorrect
                              ? "border-blue-500 bg-blue-50"
                              : isWrong
                              ? "border-neutral4 bg-neutral5"
                              : "border-neutral4"
                          }`}
                        >
                          <div
                            className={`w-4 h-4 rounded flex items-center justify-center shrink-0 ${
                              isCorrect
                                ? "bg-blue-500 text-white"
                                : isWrong
                                ? "bg-red-500 text-white"
                                : "border-2 border-neutral4"
                            }`}
                          >
                            {isCorrect && (
                              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                                <polyline points="20 6 9 17 4 12" />
                              </svg>
                            )}
                            {isWrong && (
                              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                                <line x1="18" y1="6" x2="6" y2="18" />
                                <line x1="6" y1="6" x2="18" y2="18" />
                              </svg>
                            )}
                          </div>
                          <span className="text-sm text-neutral1">{opt.label}</span>
                          {isCorrect && (
                            <span className="ml-auto text-xs text-blue-600 font-medium">Jawaban Benar</span>
                          )}
                          {!isStudentAnswer && isCorrectOption && (
                            <span className="ml-auto text-xs text-blue-600 font-medium">Jawaban Benar</span>
                          )}
                        </div>
                      );
                    })}
                </div>
              )}

              {/* Auto graded: shorttext / number */}
              {(q.type === "shorttext" || q.type === "number") && (
                <div className="space-y-3">
                  <div className={`p-4 rounded-lg border ${Number(answer?.score || 0) > 0 ? "bg-blue-50 border-blue-200" : "bg-red-50 border-red-200"}`}>
                    <p className="text-sm text-neutral2 mb-1">Your Answer:</p>
                    <p className="text-base text-neutral1 font-medium">
                      {answer?.value_text || "-"}
                    </p>
                  </div>
                  {Number(answer?.score || 0) === 0 && (
                    q.correct_answer_text ? (
                      <div className="w-full inline-flex items-center gap-2 px-4 py-2 bg-gray-100 border border-gray-200 rounded-md">
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-400 shrink-0">
                          <circle cx="12" cy="12" r="10" />
                          <line x1="12" y1="16" x2="12" y2="12" />
                          <line x1="12" y1="8" x2="12.01" y2="8" />
                        </svg>
                        <span className="text-sm text-gray-500 font-medium">Jawaban Benar:</span>
                        <span className="text-sm text-gray-700 font-medium">{q.correct_answer_text}</span>
                      </div>
                    ) : (
                      <div className="w-full inline-flex items-center gap-2 px-4 py-2 bg-blue-50 border border-blue-200 rounded-md">
                        <span className="text-sm text-blue-700 font-medium">Menunggu dinilai oleh Asisten</span>
                      </div>
                    )
                  )}
                </div>
              )}

              {/* Manual graded: essay / long text */}
              {isManual && (
                <div className="space-y-3">
                  <div className="p-4 bg-neutral5 rounded-lg border border-neutral4">
                    <p className="text-sm text-neutral2 mb-1">Your Answer:</p>
                    <p className="text-base text-neutral1 font-medium">
                      {answer?.value_text || "-"}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-medium text-neutral2">Nilai:</span>
                    <input
                      type="number"
                      min="0"
                      max={q.points || 0}
                      value={scores[q.id] || 0}
                      onChange={(e) => handleScoreChange(q.id, parseInt(e.target.value) || 0)}
                      className="w-16 px-2 py-1.5 border-2 border-blue-400 rounded-lg text-sm font-bold text-blue-700 text-center focus:outline-none focus:border-blue-500"
                    />
                    <span className="text-sm text-neutral3">/ {q.points || 0} poin</span>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Save Button - only show if there's any manual grading question */}
      {hasManualGrading && (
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
                  <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/>
                  <polyline points="17 21 17 13 7 13 7 21"/>
                  <polyline points="7 3 7 8 15 8"/>
                </svg>
                Simpan Nilai
              </>
            )}
          </button>
        </div>
      )}

      <ToastContainer />
    </div>
  );
}