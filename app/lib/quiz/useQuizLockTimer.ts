"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { startQuizSession, StartQuizSessionResponse } from "@/app/api/kursus";
import { getApiErrorMessage } from "@/app/lib/apiErrors";

export type QuizLockStatus =
  | "idle"          // Belum panggil start
  | "loading"       // Sedang panggil /start
  | "started"       // Timer berjalan, punya remaining_seconds dari server
  | "expired"       // Waktu habis, belum submit
  | "no-duration"   // Quiz tanpa durasi → fallback ke flow lama (422)
  | "conflict"      // Ada sesi aktif lain di course ini (409)
  | "error";        // Error lain

export interface RestoredAnswer {
  field_id: number;
  value: string;
  selected_options?: number[];
}

export interface UseQuizLockTimerOptions {
  courseId: number;
  type: string;       // "section" | "sub-section" | "sub-sub-section"
  itemId: number;
  classroomId?: number | null;
  onExpire?: () => void;  // Callback saat waktu hampir habis (≤5 detik)
}

export interface UseQuizLockTimerReturn {
  status: QuizLockStatus;
  remainingSeconds: number | null;
  restoredAnswers: RestoredAnswer[];
  error: string | null;
  start: () => Promise<QuizLockStatus>;
}

export function useQuizLockTimer({
  courseId,
  type,
  itemId,
  classroomId,
  onExpire,
}: UseQuizLockTimerOptions): UseQuizLockTimerReturn {
  const [status, setStatus] = useState<QuizLockStatus>("idle");
  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(null);
  const [restoredAnswers, setRestoredAnswers] = useState<RestoredAnswer[]>([]);
  const [error, setError] = useState<string | null>(null);

  // Ref untuk interval — agar tidak stale closure
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  // Ref untuk onExpire agar tidak perlu re-register interval saat callback berubah
  const onExpireRef = useRef(onExpire);
  useEffect(() => {
    onExpireRef.current = onExpire;
  }, [onExpire]);

  // Trigger auto-submit saat ≤5 detik tersisa atau waktu habis (di luar updater state)
  useEffect(() => {
    if (status === "expired" || (status === "started" && remainingSeconds !== null && remainingSeconds <= 5)) {
      onExpireRef.current?.();
    }
  }, [status, remainingSeconds]);

  // Cleanup interval saat unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  const startCountdown = useCallback((initialSeconds: number) => {
    // Bersihkan interval lama jika ada
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    setRemainingSeconds(initialSeconds);

    intervalRef.current = setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev === null || prev <= 1) {
          clearInterval(intervalRef.current!);
          intervalRef.current = null;
          setStatus("expired");
          return 0;
        }

        return prev - 1;
      });
    }, 1000);
  }, []);

  const start = useCallback(async (): Promise<QuizLockStatus> => {
    if (status === "loading") return "loading";
    setStatus("loading");
    setError(null);

    try {
      const response: StartQuizSessionResponse = await startQuizSession(
        courseId,
        type,
        itemId,
        classroomId,
      );

      const data = (response as any).data ?? response;

      setRestoredAnswers(data.restored_answers ?? []);
      setStatus("started");
      startCountdown(data.remaining_seconds);
      return "started";
    } catch (err: unknown) {
      const code = (err as { status?: number } | null)?.status;

      // 422 → Quiz tanpa durasi, fallback ke flow lama
      if (code === 422) {
        setStatus("no-duration");
        return "no-duration";
      }

      // 409 → Ada sesi aktif lain
      if (code === 409) {
        setStatus("conflict");
        setError(getApiErrorMessage(err, "Anda memiliki sesi quiz yang sedang berlangsung."));
        return "conflict";
      }

      // Error lain
      setStatus("error");
      setError(getApiErrorMessage(err, "Gagal memulai sesi quiz."));
      return "error";
    }
  }, [courseId, type, itemId, classroomId, status, startCountdown]);

  return {
    status,
    remainingSeconds,
    restoredAnswers,
    error,
    start,
  };
}
