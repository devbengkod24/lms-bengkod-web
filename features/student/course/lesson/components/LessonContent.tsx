"use client";

import StartAttemptScreen from "../../quiz/StartAttemptScreen";
import QuizForm from "../../quiz/QuizForm";
import QuizResult from "@/features/shared/kursus/quiz/QuizResult";
import AssignmentView from "../../assignment/AssignmentView";
import ContentLoadError from "@/features/shared/kursus/ContentLoadError";
import { latestAttemptScore } from "@/app/lib/quiz";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useLessonContent } from "../hooks/useLessonContent";
import { LessonArticle } from "./LessonArticle";

export function LessonContent() {
  const { itemType, contentBlocks, quizQuestions, assignmentBlocks, contentTitle, quizStatus, setQuizStatus, quizTitle, submittedAnswers, submittedAt, quizScore, quizTotalPoints, quizStatusApi, attemptState, loadError, setLoadError, setReloadKey, isStudent, isAdminOrAsisten, isClassExpired, contentId, submitAnswers, assignment } = useLessonContent();
  const { uploadedFiles, setUploadedFiles, isAssignmentSubmitted, assignmentSubmittedAt, assignmentScore, assignmentLatestScore, assignmentTotalPoints, isAssignmentSubmitting, showSubmitModal, setShowSubmitModal, handleAssignmentSubmit, getAssignmentSubmittedAnswer, getAssignmentSubmittedScore, isAssignmentPendingGrading } = assignment;
  return (
    <>
      <style>{`
        .markdown-preview img { display: block; max-width: min(100%, 720px); height: auto; margin-left: auto; margin-right: auto; border-radius: 8px; }
        .markdown-preview h1, .markdown-preview h2, .markdown-preview h3, .markdown-preview h4 { color: #111827; font-weight: 700; margin-top: 1.5rem; margin-bottom: 0.75rem; }
        .markdown-preview p { color: #374151; line-height: 1.75; margin-bottom: 1.25rem; font-size: 0.875rem; }
        .markdown-preview ul { list-style-type: disc; padding-left: 1.25rem; margin-bottom: 1.25rem; }
        .markdown-preview ol { list-style-type: decimal; padding-left: 1.25rem; margin-bottom: 1.25rem; }
        .markdown-preview li { color: #374151; margin-bottom: 0.375rem; line-height: 1.6; font-size: 0.875rem; }
        .markdown-preview strong { color: #111827; font-weight: 700; }
        .quiz-radio { width: 18px; height: 18px; border-radius: 50%; border: 2px solid #d1d5db; display: flex; align-items: center; justify-content: center; flex-shrink: 0; transition: all 0.15s; }
        .quiz-radio.correct { border-color: #185FA5; }
        .quiz-radio.correct::after { content: ''; width: 10px; height: 10px; border-radius: 50%; background-color: #185FA5; }
        .quiz-checkbox { width: 18px; height: 18px; border-radius: 4px; border: 2px solid #d1d5db; display: flex; align-items: center; justify-content: center; flex-shrink: 0; transition: all 0.15s; }
        .quiz-checkbox.correct { border-color: #185FA5; background-color: #185FA5; }
        .quiz-checkbox.correct::after { content: '✓'; color: white; font-size: 12px; }
      `}</style>
      <div className="w-full">
        {loadError && (
          <ContentLoadError
            message={loadError.message}
            onRetry={loadError.retry ? () => {
              setLoadError(null);
              setReloadKey((k) => k + 1);
            } : undefined}
          />
        )}

        {itemType === "QUIZ" && (
          <>
            {quizStatus === "loading" && (
              <div className="flex justify-center py-12">
                <div className="animate-pulse text-neutral2">Loading...</div>
              </div>
            )}
            {quizStatus !== "loading" && quizQuestions.length === 0 && (
              <div className="bg-white rounded-xl shadow-sm border border-neutral4 p-6 md:p-8 flex-1 flex flex-col">

                <div className="min-h-[200px] flex flex-col items-center justify-center text-center px-4">
                  <svg className="w-12 h-12 text-neutral3 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5.586a1 1 0 0 1 .707.293l5.414 5.414a1 1 0 0 1 .293.707V19a2 2 0 0 1-2 2z" />
                  </svg>
                  <p className="text-sm font-medium text-neutral2">Materi belum tersedia</p>
                  <p className="text-xs text-neutral3 mt-1">Konten untuk quiz ini belum ditambahkan.</p>
                </div>
              </div>
            )}
            {quizStatus === "start" && quizQuestions.length > 0 && (
              <StartAttemptScreen studentTheme={isStudent}
                quizTitle={quizTitle}
                questionCount={quizQuestions.length}
                quizQuestions={quizQuestions}
                onStart={() => setQuizStatus("taking")}
                isUnlimitedAttempt
                attemptsUsed={attemptState?.attempts_used ?? 0}
                attemptsLeft={attemptState?.attempts_left ?? null}
                maxAttempts={attemptState?.max_attempts ?? null}
                passingGrade={attemptState?.passing_grade ?? null}
                isClassExpired={isClassExpired}
                contentId={contentId}
              />
            )}
            {quizStatus === "taking" && quizQuestions.length > 0 && (
              <div className="bg-white rounded-xl shadow-sm border border-neutral4 p-6 md:p-8 flex-1 flex flex-col">
                <QuizForm studentTheme={isStudent}
                  itemId={contentId}
                  questions={quizQuestions}
                  isAdminOrAsisten={isAdminOrAsisten}
                  quizTitle={quizTitle}
                  onSubmit={submitAnswers}
                />
              </div>
            )}
            {quizStatus === "submitted" && (
              <div className="bg-white rounded-xl shadow-sm border border-neutral4 p-6 md:p-8 flex-1 flex flex-col">
                <QuizResult
                  quizTitle={quizTitle}
                  questions={quizQuestions}
                  answers={submittedAnswers}
                  submittedAt={submittedAt}
                  score={quizScore}
                  totalPoints={quizTotalPoints}
                  status={quizStatusApi}
                  onReAttempt={() => setQuizStatus("start")}
                  attemptsUsed={attemptState?.attempts_used}
                  attemptsLeft={attemptState?.attempts_left}
                  bestScore={attemptState?.best_score}
                  latestScore={attemptState ? latestAttemptScore(attemptState) : undefined}
                  isClassExpired={isClassExpired}
                  contentId={contentId}
                />
              </div>
            )}
          </>
        )}

        {itemType === "ASSIGNMENT" && (
          <AssignmentView
            title={contentTitle}
            blocks={assignmentBlocks}
            isStudent={isStudent}
            isSubmitted={isAssignmentSubmitted}
            submittedAt={assignmentSubmittedAt}
            isPendingGrading={isAssignmentPendingGrading}
            score={assignmentScore}
            latestScore={assignmentLatestScore}
            totalPoints={assignmentTotalPoints}
            getSubmittedAnswer={getAssignmentSubmittedAnswer}
            getSubmittedScore={getAssignmentSubmittedScore}
            uploadedFiles={uploadedFiles}
            setUploadedFiles={setUploadedFiles}
            isSubmitting={isAssignmentSubmitting}
            showSubmitModal={showSubmitModal}
            setShowSubmitModal={setShowSubmitModal}
            onConfirmSubmit={handleAssignmentSubmit}
            contentId={contentId}
            isClassExpired={isClassExpired}
          />
        )}

        {!loadError && itemType === "ARTICLE" && <LessonArticle contentBlocks={contentBlocks} />}
        {!loadError && !itemType && <p role="status" className="py-8 text-center text-sm text-muted-foreground">Memuat materi…</p>}
      </div>
      <ToastContainer />
    </>
  );
}
