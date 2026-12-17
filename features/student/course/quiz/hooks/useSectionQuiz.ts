"use client";

import { chooseCourseClassroomMessage } from "@/app/lib/classroom";
import { useKursusContext } from "@/features/shared/kursus/KursusContext";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useState, useRef } from "react";
import Cookies from "js-cookie";
import { contentLoadError, isQuizPassed, latestAttemptAnswers, latestAttemptScore, SubmitAnswer } from "@/app/lib/quiz";
import { toast } from "react-toastify";
import { getApiErrorMessage } from "@/app/lib/apiErrors";
import { useQuizLockTimer } from "@/app/lib/quiz/useQuizLockTimer";
import { getContentDetail, submitQuizAnswer, getQuizSubmission, type MySubmissionResponse } from "../services/courseQuiz";
import type { QuizConfig, QuizQuestions, QuizStatus } from "../types/quiz";
import { useSectionQuizLoader } from "./useSectionQuizLoader";

export function useSectionQuiz() {
  const { sections, addCompletedItem, isClassExpired, activeClassroomId } = useKursusContext();
  const pathname = usePathname();
  const router = useRouter();
  const pathParts = pathname.split("/");
  const idKursus = Number(pathParts[2]);
  const quizId = Number(pathParts[4]);

  const [quizData, setQuizData] = useState(false);
  const [quizConfig, setQuizConfig] = useState<QuizConfig>({ maxAttempts: null, durationMinutes: null, passingGrade: null });

  const [quizStatus, setQuizStatus] = useState<QuizStatus>("loading");
  const [isResuming, setIsResuming] = useState(false);
  const [quizTitle, setQuizTitle] = useState("");
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestions>([]);
  const [submittedAnswers, setSubmittedAnswers] = useState<{ builder_field_id: number; value_text: string }[]>([]);
  const [submittedAt, setSubmittedAt] = useState("");
  const [quizScore, setQuizScore] = useState<string>("");
  const [quizTotalPoints, setQuizTotalPoints] = useState<number>(0);
  const [quizStatusApi, setQuizStatusApi] = useState<string>("");
  const [attemptsLeft, setAttemptsLeft] = useState<number | null>(null);
  const [bestScore, setBestScore] = useState<number | undefined>(undefined);
  const [loadError, setLoadError] = useState<{ message: string; retry: boolean } | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [latestScore, setLatestScore] = useState<number | undefined>(undefined);

  // Flag untuk mencegah auto-submit dipanggil lebih dari sekali
  const autoSubmitCalledRef = useRef(false);
  // Jawaban terbaru dari QuizForm, dipakai auto-submit saat timer habis
  const latestAnswersRef = useRef<SubmitAnswer[]>([]);

  const SESSION_KEY = `quiz_active_${idKursus}_${quizId}_${activeClassroomId}`;

  let userRole = Cookies.get("user_role") || "unknown";
  if (userRole === "assistant") userRole = "asisten";
  if (userRole === "lecture") userRole = "dosen";
  const isStudent = userRole === "student";
  const isAdminOrAsisten = ["admin", "asisten", "dosen"].includes(userRole);

  const applySubmission = useCallback((submissionData: MySubmissionResponse) => {
    setSubmittedAnswers(latestAttemptAnswers(submissionData));
    setSubmittedAt(submissionData.last_attempted_at || "");
    setQuizScore(String(submissionData.score || "0"));
    setQuizTotalPoints(submissionData.total_points || 0);
    setQuizStatusApi(submissionData.status || "");
    setAttemptsLeft(submissionData.attempts_left ?? null);
    setBestScore(submissionData.best_score ?? undefined);
    setLatestScore(latestAttemptScore(submissionData));
  }, []);

  const submitAnswers = async (answers: SubmitAnswer[]) => {
    autoSubmitCalledRef.current = true;
    try {
      await submitQuizAnswer(idKursus, "section", quizId, answers, activeClassroomId);
    } catch (error) {
      autoSubmitCalledRef.current = false;
      toast.error(getApiErrorMessage(error, "Gagal submitting quiz. Silakan coba lagi."));
      return;
    }

    sessionStorage.removeItem(SESSION_KEY);
    setSubmittedAnswers(answers);
    setQuizStatus("submitted");

    try {
      // Re-fetch content detail untuk is_correct values
      const detailResponse = await getContentDetail(idKursus, "section", quizId, activeClassroomId ?? undefined);
      const detailData = detailResponse?.builder_fields ? detailResponse : (detailResponse?.data || {});
      setQuizQuestions(detailData.builder_fields || []);

      // Re-fetch my-submission untuk score & answers lengkap
      const submissionData = await getQuizSubmission(idKursus, "section", quizId, activeClassroomId);
      applySubmission(submissionData);

      const sectionData = sections.find((s) => s.id === quizId);
      const fallbackPassingGrade =
        sectionData?.passing_grade ?? sectionData?.configuration?.passing_grade ?? null;
      const effectivePassingGrade =
        quizConfig.passingGrade ?? fallbackPassingGrade ?? null;
      const hasPassed =
        detailData?.is_passed === true ||
        isQuizPassed(submissionData, effectivePassingGrade);
      if (hasPassed) {
        addCompletedItem(quizId, "section");
        router.refresh();
      }
    } catch {
      toast.warning("Jawaban terkirim, tapi nilai belum bisa dimuat. Muat ulang halaman.");
    }
  };

  // ── Auto-submit handler ──
  const handleAutoSubmit = async () => {
    if (quizStatus !== "taking" || autoSubmitCalledRef.current) return;

    const answers = latestAnswersRef.current;
    if (answers.length === 0) {
      autoSubmitCalledRef.current = true;
      sessionStorage.removeItem(SESSION_KEY);
      setIsResuming(false);
      setQuizStatus("start");
      toast.info("Waktu habis. Tidak ada jawaban yang dikirim.");
      return;
    }
    await submitAnswers(answers);
    // Auto-submit hanya sekali walau gagal; mahasiswa masih bisa klik Submit manual.
    autoSubmitCalledRef.current = true;
  };

  // ── useQuizLockTimer hook — hanya aktif untuk Final Quiz ──
  const lockTimer = useQuizLockTimer({
    courseId: idKursus,
    type: "section",
    itemId: quizId,
    classroomId: activeClassroomId,
    onExpire: handleAutoSubmit,
  });

  useSectionQuizLoader({ idKursus, quizId, isStudent, reloadKey, applySubmission, setQuizData, setQuizTitle, setQuizQuestions, setQuizConfig, setQuizStatus, setAttemptsLeft, setBestScore, setIsResuming, setLoadError });

  const handleReAttempt = () => {
    autoSubmitCalledRef.current = false;
    setIsResuming(false);
    sessionStorage.removeItem(SESSION_KEY);
    setQuizStatus("start");
    setSubmittedAnswers([]);
    setSubmittedAt("");
    setQuizScore("");
    setLatestScore(undefined);
    setQuizTotalPoints(0);
    setQuizStatusApi("");
  };

  const remainingSecs = lockTimer.remainingSeconds;
  const isTimedQuiz = !!quizConfig.durationMinutes;

  // Jawaban restore dari autosave sebelumnya (jika ada)
  const restoredInitialAnswers = lockTimer.restoredAnswers.map((a) => ({
    builder_field_id: a.field_id,
    value_text: a.value,
    selected_options: a.selected_options,
  }));

  async function startAttempt() {
    if (isStudent && activeClassroomId === null) {
      toast.error(chooseCourseClassroomMessage);
      return;
    }
    autoSubmitCalledRef.current = false;
    latestAnswersRef.current = [];

    if (isTimedQuiz && isStudent) {
      // Final Quiz bertimer → panggil /start endpoint (staf preview tanpa sesi/timer)
      sessionStorage.setItem(SESSION_KEY, "1");
      const lockStatus = await lockTimer.start();
      if (lockStatus === "started" || lockStatus === "no-duration") {
        setQuizStatus("taking");
      } else {
        sessionStorage.removeItem(SESSION_KEY);
      }
    } else {
      // Quiz tanpa timer → langsung mulai, tidak perlu /start
      setQuizStatus("taking");
    }
  }

  return { courseId: idKursus, quizData, quizConfig, quizStatus, isResuming, quizTitle, quizQuestions, submittedAnswers, submittedAt, quizScore, quizTotalPoints, quizStatusApi, attemptsLeft, bestScore, loadError, setLoadError, setReloadKey, latestScore, isStudent, isAdminOrAsisten, isClassExpired, quizId, lockTimer, submitAnswers, handleReAttempt, startAttempt, latestAnswersRef, remainingSecs, isTimedQuiz, restoredInitialAnswers };
}
