"use client";

import { finishExam, getRunningExam, sendAnswer } from "../services/exam";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { readFailedAnswers, storeFailedAnswers, updateFailedAnswers, type FailedAnswer } from "../utils/failedAnswers";
import type { RunningExam } from "../types/runningExam";
import { applyExamAnswer, createExamAnswerTracker } from "../utils/examAnswers";

export function useRunningExam(courseId: number, page: number) {
  const router = useRouter();
  const [exam, setExam] = useState<RunningExam | null>(null);
  const [loadedPage, setLoadedPage] = useState(0);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [failedAnswers, setFailedAnswers] = useState<FailedAnswer[]>([]);
  const attemptKey = useRef("");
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
        if (data?.start_time) {
          const key = `exam-failed:${courseId}:${data.start_time}`;
          if (attemptKey.current !== key) {
            attemptKey.current = key;
            setFailedAnswers(readFailedAnswers(key));
          }
        }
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
        setError("Soal ujian gagal dimuat. Periksa koneksi dan coba lagi.");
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
    const choice = { questionId, answerId, page };
    const key = attemptKey.current;
    let saved = false;
    try {
      await sendAnswer(courseId, { question_id: questionId, answer_id: answerId });
      saved = true;
      answerTracker.markSaved(questionId, answerId);
      setExam((value) => applyExamAnswer(value, questionId, answerId));
    } catch {
      // Simpan pilihan untuk dicoba ulang, tanpa menganggapnya sudah diterima server.
    } finally {
      if (attemptKey.current === key) {
        const next = updateFailedAnswers(failedAnswers, choice, saved);
        setFailedAnswers(next);
        if (key) storeFailedAnswers(key, next);
      }
      actionPending.current = false;
      setSaving(false);
    }
  }

  async function finish() {
    if (actionPending.current || failedAnswers.length > 0 || loadedPage !== page || error) return;
    actionPending.current = true;
    setFinishing(true);
    setActionError("");
    try {
      await finishExam(courseId);
      router.push(resultUrl);
    } catch {
      setActionError("Ujian gagal dikumpulkan. Silakan coba lagi.");
      actionPending.current = false;
      setFinishing(false);
    }
  }

  return { exam, error, actionError, failedAnswers, loaded: loadedPage === page, saving, finishing, select, finish, retry: () => {
    setError("");
    setAttempt((value) => value + 1);
  } };
}
