"use client";

import "react-toastify/dist/ReactToastify.css";
import { ToastContainer } from "react-toastify";
import { useAssignmentSubmission } from "../../hooks/useAssignmentSubmission";
import { AssistantAssignmentSubmission } from "./AssistantAssignmentSubmission";
import { AssignmentAnswerField } from "./AssignmentAnswerField";
import { AssignmentSubmissionLoading } from "./AssignmentSubmissionLoading";

const formatDate = (dateStr?: string | null) => {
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

export function AssignmentSubmissionDetail() {
  const model = useAssignmentSubmission();
  if (model.assistant) return <AssistantAssignmentSubmission model={model} />;

  const { submissionData, builderFields, scores, totalScore, loading, isSaving, handleScoreChange, handleSave } = model;

  if (loading) return <AssignmentSubmissionLoading />;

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

      {builderFields.map(field => (
        <AssignmentAnswerField
          key={field.id}
          field={field}
          answer={submissionData.answers?.find(answer => answer.builder_field_id === field.id)}
          scores={scores}
          handleScoreChange={handleScoreChange}
        />
      ))}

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
