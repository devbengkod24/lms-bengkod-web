"use client";

import { finishExam, getRunningExam, sendAnswer } from "../services/exam";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { getApiErrorMessage } from "@/app/lib/apiErrors";
import type { RunningExam } from "../types/runningExam";
import { applyExamAnswer, createExamAnswerTracker } from "../utils/examAnswers";

type FailedAnswer = { questionId: number; answerId: number; message: string };

export function useRunningExam(courseId: number, page: number) {
  const router = useRouter();
  const [exam, setExam] = useState<RunningExam | null>(null);
  const [loadedPage, setLoadedPage] = useState(0);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [failedAnswer, setFailedAnswer] = useState<FailedAnswer | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [saving, setSaving] = useState(false);
  const [finishing, setFinishing] = useState(false);
  const [answerTracker] = useState(createExamAnswerTracker);
  const actionPending = useRef(false);
  const resultUrl = `/kursus/${courseId}/exam/result`;

  useEffect(() => {
    let active = true;
    let timeout: ReturnType<typeof setTimeout>;
    async function refresh() {
      const requestRevision = answerTracker.getRevision();
      try {
        const { data } = await getRunningExam(courseId, page);
        if (!active) return;
        setExam(answerTracker.reconcile(data ?? null, requestRevision));
        setLoadedPage(page);
        setError("");
        if (data?.duration) timeout = setTimeout(refresh, 1000);
      } catch (failure) {
        if (!active) return;
        const reason = (failure as { status?: number; data?: { error?: string } } | null);
        if (reason?.status === 400 && /Data tidak ditemukan untuk course ID|Waktu ujian sudah habis/.test(reason.data?.error ?? "")) {
          router.push(resultUrl);
          return;
        }
        setError(getApiErrorMessage(failure, "Soal ujian gagal dimuat. Periksa koneksi dan coba lagi."));
      }
    }

    void refresh();
    return () => { active = false; clearTimeout(timeout); };
  }, [answerTracker, attempt, courseId, page, resultUrl, router]);

  async function select(questionId: number, answerId: number) {
    if (actionPending.current) return;
    actionPending.current = true;
    setSaving(true);
    setActionError("");
    setFailedAnswer(null);
    try {
      await sendAnswer(courseId, { question_id: questionId, answer_id: answerId });
      answerTracker.markSaved(questionId, answerId);
      setExam((value) => applyExamAnswer(value, questionId, answerId));
    } catch (failure) {
      setFailedAnswer({ questionId, answerId, message: getApiErrorMessage(failure, "Jawaban gagal disimpan.") });
    } finally {
      actionPending.current = false;
      setSaving(false);
    }
  }

  async function finish() {
    if (actionPending.current) return;
    actionPending.current = true;
    setFinishing(true);
    setActionError("");
    setFailedAnswer(null);
    try {
      await finishExam(courseId);
      router.push(resultUrl);
    } catch (failure) {
      setActionError(getApiErrorMessage(failure, "Ujian gagal dikumpulkan. Silakan coba lagi."));
      actionPending.current = false;
      setFinishing(false);
    }
  }

  return { exam, error, actionError, failedAnswer, loaded: loadedPage === page, saving, finishing, select, finish, retry: () => {
    setError("");
    setAttempt((value) => value + 1);
  } };
}
