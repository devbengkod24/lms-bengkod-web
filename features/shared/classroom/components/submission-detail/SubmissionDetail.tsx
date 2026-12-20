"use client";

import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { isManualGradingField } from "@/app/api/kursus";
import { useSubmissionDetail } from "../../hooks/useSubmissionDetail";
import type { ModuleType } from "../../types/classroomDetail";
import { getAnswer } from "../../utils/submissionGrading";
import { AssistantSubmissionDetail } from "./AssistantSubmissionDetail";
import { AssignmentAnswerCard } from "./AssignmentAnswerCard";
import { GradingActions } from "./GradingActions";
import { QuizQuestionCard } from "./QuizQuestionCard";
import { StudentSummary } from "./StudentSummary";
import { SubmissionLoading } from "./SubmissionLoading";

export function SubmissionDetail({ type }: { type: ModuleType }) {
  const model = useSubmissionDetail(type);
  if (model.assistant) return <AssistantSubmissionDetail model={model} />;
  const { questions, submission, scores, loading, saving, handleScoreChange, handleSave } = model;
  if (loading) return <SubmissionLoading type={type} />;
  if (!submission) {
    return (
      <div className="flex items-center justify-center min-h-[200px]">
        <span className="text-slate-400">Data submission tidak ditemukan</span>
      </div>
    );
  }

  const quiz = type === "QUIZ";
  const cards = questions.map((q, index) => {
    const props = { q, answer: getAnswer(submission, q.id), scores, handleScoreChange };
    return quiz
      ? <QuizQuestionCard key={q.id} index={index} {...props} />
      : <AssignmentAnswerCard key={q.id} {...props} />;
  });

  return (
    <div className={quiz ? "max-w-6xl mx-auto px-6 py-6 space-y-6" : "max-full mx-auto py-6 space-y-6"}>
      <StudentSummary type={type} submission={submission} />
      {quiz ? <div className="space-y-5">{cards}</div> : cards}
      {(!quiz || questions.some(isManualGradingField)) && (
        <GradingActions saving={saving} handleSave={handleSave} />
      )}
      <ToastContainer />
    </div>
  );
}
