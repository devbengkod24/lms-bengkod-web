"use client";

import { finishExam, getRunningExam, sendAnswer } from "../services/exam";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getApiErrorMessage } from "@/app/lib/apiErrors";

interface RunningExam {
  course: string;
  duration: number;
  start_time: string;
  exams: {
    last_page: number;
    data: { question_id: number; question: string; answers: { answer_id: number; answer: string; selected: boolean }[] }[];
  };
}

export function useRunningExam(courseId: number, page: number) {
  const router = useRouter();
  const [exam, setExam] = useState<RunningExam | null>(null);
  const [loadedPage, setLoadedPage] = useState(0);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [saving, setSaving] = useState(false);
  const [finishing, setFinishing] = useState(false);
  const resultUrl = `/kursus/${courseId}/exam/result`;

  useEffect(() => {
    let active = true;
    let timeout: ReturnType<typeof setTimeout>;
    async function refresh() {
      try {
        const { data } = await getRunningExam(courseId, page);
        if (!active) return;
        setExam(data ?? null);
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
  }, [attempt, courseId, page, resultUrl, router]);

  async function select(questionId: number, answerId: number) {
    if (saving || finishing) return;
    setSaving(true);
    setActionError("");
    try {
      await sendAnswer(courseId, { question_id: questionId, answer_id: answerId });
      setExam((value) => !value ? value : {
        ...value,
        exams: { ...value.exams, data: value.exams.data.map((question) => question.question_id !== questionId ? question : {
          ...question,
          answers: question.answers.map((answer) => ({ ...answer, selected: answer.answer_id === answerId })),
        }) },
      });
    } catch (failure) {
      setActionError(getApiErrorMessage(failure, "Jawaban gagal disimpan. Silakan pilih kembali."));
    } finally {
      setSaving(false);
    }
  }

  async function finish() {
    if (saving || finishing) return;
    setFinishing(true);
    setActionError("");
    try {
      await finishExam(courseId);
      router.push(resultUrl);
    } catch (failure) {
      setActionError(getApiErrorMessage(failure, "Ujian gagal dikumpulkan. Silakan coba lagi."));
      setFinishing(false);
    }
  }

  return { exam, error, actionError, loaded: loadedPage === page, saving, finishing, select, finish, retry: () => {
    setError("");
    setAttempt((value) => value + 1);
  } };
}
