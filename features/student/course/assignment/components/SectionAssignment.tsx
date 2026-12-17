"use client";

import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import AssignmentView from "../AssignmentView";
import ContentLoadError from "@/features/shared/kursus/ContentLoadError";
import { useSectionAssignment } from "../hooks/useSectionAssignment";

export function SectionAssignment() {
  const { empty, assignmentId, assignmentData, isStudent, isClassExpired, isSubmitted, submittedAt, submissionStatus, submittedAnswers, score, latestScore, totalPoints, uploadedFiles, setUploadedFiles, isSubmitting, showSubmitModal, setShowSubmitModal, handleSubmit, loadError, setLoadError, setReloadKey } = useSectionAssignment();

  if (loadError) {
    return (
      <ContentLoadError
        message={loadError}
        onRetry={() => {
          setLoadError("");
          setReloadKey((k) => k + 1);
        }}
      />
    );
  }

  if (empty) return <p className="py-8 text-center text-sm text-muted">Belum ada penugasan untuk ditampilkan.</p>;

  if (!assignmentData) {
    return (
      <div className="max-w-6xl mx-auto px-6 py-6">
        <div role="status" aria-label="Memuat penugasan" className="animate-pulse space-y-4">
          <div className="h-8 bg-neutral4 rounded w-1/4"></div>
          <div className="h-32 bg-neutral4 rounded"></div>
        </div>
      </div>
    );
  }

  const isPendingGrading = submissionStatus === "PENDING_GRADING";
  const getSubmittedAnswer = (blockId: number) =>
    submittedAnswers.find((a) => a.builder_field_id === blockId)?.value_text || "";
  const getSubmittedScore = (blockId: number) => {
    const answer = submittedAnswers.find((a) => a.builder_field_id === blockId);
    return answer ? answer.score : "0";
  };

  return (
    <div className="w-full">
      <AssignmentView
        title={assignmentData.title}
        blocks={assignmentData.builder_fields || []}
        isStudent={isStudent}
        isSubmitted={isSubmitted}
        submittedAt={submittedAt}
        isPendingGrading={isPendingGrading}
        score={score}
        latestScore={latestScore}
        totalPoints={totalPoints}
        getSubmittedAnswer={getSubmittedAnswer}
        getSubmittedScore={getSubmittedScore}
        uploadedFiles={uploadedFiles}
        setUploadedFiles={setUploadedFiles}
        isSubmitting={isSubmitting}
        showSubmitModal={showSubmitModal}
        setShowSubmitModal={setShowSubmitModal}
        onConfirmSubmit={handleSubmit}
        contentId={assignmentId}
        isClassExpired={isClassExpired}
      />
      <ToastContainer />
    </div>
  );
}
