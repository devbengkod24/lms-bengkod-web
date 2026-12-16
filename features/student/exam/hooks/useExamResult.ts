"use client";

import { getCertificate, getHistoriesExam, startExam, getFeedback } from "../services/exam";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getApiErrorMessage } from "@/app/lib/apiErrors";
import type { ExamHistory } from "../types/examResult";

export function useExamResult(courseId: number) {
  const router = useRouter();
  const [history, setHistory] = useState<ExamHistory | null>(null);
  const [feedbackId, setFeedbackId] = useState<unknown>();
  const [state, setState] = useState<"loading" | "error" | "ready">("loading");
  const [attempt, setAttempt] = useState(0);
  const [pending, setPending] = useState(false);
  const [actionError, setActionError] = useState("");
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    let active = true;
    Promise.allSettled([getHistoriesExam(courseId), getFeedback(courseId)]).then(([historyResult, feedback]) => {
      if (!active) return;
      if (historyResult.status === "rejected") {
        setState("error");
        return;
      }
      setHistory(historyResult.value.data?.[0] ?? null);
      if (feedback.status === "fulfilled") setFeedbackId(feedback.value.data?.id);
      else setActionError("Status umpan balik gagal dimuat. Muat ulang untuk memeriksa syarat sertifikat.");
      setState("ready");
    });
    return () => { active = false; };
  }, [courseId, attempt]);

  useEffect(() => {
    const goBack = () => router.push(`/kursus/${courseId}/artikel/0`);
    window.addEventListener("popstate", goBack);
    return () => window.removeEventListener("popstate", goBack);
  }, [courseId, router]);

  const retryAt = history ? Date.parse(`${history.date}T${history.end_time}`) + 3_600_000 : 0;
  const waitToRetry = retryAt > now;

  useEffect(() => {
    if (!waitToRetry) return;
    const timer = setTimeout(() => setNow(Date.now()), Math.min(retryAt - now, 3_600_000));
    return () => clearTimeout(timer);
  }, [retryAt, now, waitToRetry]);

  async function handleAction(action: "certificate" | "retake") {
    if (pending) return;
    setPending(true);
    setActionError("");
    try {
      if (action === "certificate") {
        const { data } = await getCertificate(courseId);
        if (!data?.certificate_url) {
          setActionError("Berkas sertifikat belum tersedia.");
          return;
        }
        router.push(data.certificate_url);
      } else {
        await startExam(courseId);
        router.push(`/kursus/${courseId}/exam`);
      }
    } catch (failure) {
      setActionError(getApiErrorMessage(failure, action === "certificate" ? "Sertifikat gagal diunduh." : "Ujian gagal dimulai."));
    } finally {
      setPending(false);
    }
  }

  const score = Number(history?.score ?? 0);
  const position = Math.max(0, Math.min(100, score)) / 2;
  const feedbackMissing = feedbackId === "" || feedbackId === null;

  return { history, state, setState, setAttempt, pending, actionError, setActionError, retryAt, waitToRetry, now, handleAction, score, position, feedbackMissing, feedbackId };
}
