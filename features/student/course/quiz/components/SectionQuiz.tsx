"use client";

import StartAttemptScreen from "../StartAttemptScreen";
import QuizForm from "../QuizForm";
import QuizResult from "@/features/shared/kursus/quiz/QuizResult";
import ContentLoadError from "@/features/shared/kursus/ContentLoadError";
import { useSectionQuiz } from "../hooks/useSectionQuiz";

const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

export function SectionQuiz() {
  const { courseId, quizData, quizConfig, quizStatus, isResuming, quizTitle, quizQuestions, submittedAnswers, submittedAt, quizScore, quizTotalPoints, quizStatusApi, attemptsLeft, bestScore, loadError, setLoadError, setReloadKey, latestScore, isStudent, isAdminOrAsisten, isClassExpired, quizId, lockTimer, submitAnswers, handleReAttempt, startAttempt, latestAnswersRef, remainingSecs, isTimedQuiz, restoredInitialAnswers } = useSectionQuiz();
  if (loadError) {
    return (
      <ContentLoadError
        message={loadError.message}
        onRetry={loadError.retry ? () => {
          setLoadError(null);
          setReloadKey((k) => k + 1);
        } : undefined}
      />
    );
  }

  if (quizStatus === "loading" || (!quizData && quizStatus !== "empty")) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-neutral4 p-6 md:p-8 flex-1 flex flex-col">
        <div role="status" aria-label="Memuat kuis" className="animate-pulse space-y-4">
          <div className="h-8 bg-neutral4 rounded w-1/4"></div>
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-24 bg-neutral4 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (quizQuestions.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-neutral4 p-6 md:p-8 flex-1 flex flex-col">

        <div className="min-h-[200px] flex flex-col items-center justify-center text-center px-4">
          <svg className="w-12 h-12 text-neutral3 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5.586a1 1 0 0 1 .707.293l5.414 5.414a1 1 0 0 1 .293.707V19a2 2 0 0 1-2 2z" />
          </svg>
          <p className="text-sm font-medium text-neutral2">Materi belum tersedia</p>
          <p className="text-xs text-neutral3 mt-1">Konten untuk quiz ini belum ditambahkan.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col">
      {/* ── Start Screen (no outer box — the inner card is the only container) ── */}
      {quizStatus === "start" && (
        <>
          <StartAttemptScreen studentTheme={isStudent}
            quizTitle={quizTitle}
            questionCount={quizQuestions.length}
            quizQuestions={quizQuestions}
            isResuming={isResuming}
            onStart={startAttempt}
            isUnlimitedAttempt={false}
            maxAttempts={quizConfig.maxAttempts}
            attemptsLeft={attemptsLeft}
            passingGrade={quizConfig.passingGrade}
            durationMinutes={quizConfig.durationMinutes}
            isClassExpired={isClassExpired}
          />

          {/* Error dari hook (409 conflict, dll) */}
          {lockTimer.status === "conflict" && lockTimer.error && (
            <div className="mx-auto w-full max-w-[340px] mt-3 p-4 bg-orange-50 border border-orange-200 rounded-lg text-sm text-orange-700 text-center">
              {lockTimer.error}
            </div>
          )}
          {lockTimer.status === "error" && lockTimer.error && (
            <div className="mx-auto w-full max-w-[340px] mt-3 p-4 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700 text-center">
              {lockTimer.error}
            </div>
          )}
        </>
      )}

      {/* ── Taking Quiz ── */}
      {quizStatus === "taking" && (
        <div className="bg-white rounded-xl shadow-sm border border-neutral4 p-6 md:p-8 flex-1 flex flex-col">
          {/* Timer display — hanya jika bertimer dan student */}
          {isTimedQuiz && remainingSecs !== null && !isAdminOrAsisten && (
            <div className={isStudent ? "sticky top-0 z-10 mb-4 self-end" : "fixed top-20 right-20 z-50"}>
              <div className={`px-4 py-2 rounded-lg flex items-center gap-2 shadow-lg ${remainingSecs < 60 ? "bg-red-100 text-red-700" : "bg-white border border-neutral4"}`}>
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
                <span className={`font-mono font-medium ${remainingSecs < 60 ? "text-red-700" : "text-neutral1"}`}>
                  {formatTime(remainingSecs)}
                </span>
              </div>
            </div>
          )}

          <QuizForm studentTheme={isStudent}
            questions={quizQuestions}
            isAdminOrAsisten={isAdminOrAsisten}
            quizTitle={quizTitle}
            // Restore jawaban dari autosave sebelumnya
            initialAnswers={restoredInitialAnswers.length > 0 ? restoredInitialAnswers : undefined}
            // Autosave props — hanya aktif jika bertimer & student
            isTimedQuiz={isTimedQuiz && !isAdminOrAsisten}
            courseId={isTimedQuiz ? courseId : undefined}
            quizType={isTimedQuiz ? "section" : undefined}
            itemId={quizId}
            onAnswersChange={(answers) => {
              latestAnswersRef.current = answers;
            }}
            onSubmit={submitAnswers}
          />
        </div>
      )}

      {/* ── Result Screen ── */}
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
            attemptsLeft={attemptsLeft}
            bestScore={bestScore}
            latestScore={latestScore}
            onReAttempt={handleReAttempt}
            isClassExpired={isClassExpired}
          />
        </div>
      )}
    </div>
  );
}
