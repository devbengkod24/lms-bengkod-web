"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { startQuizSession, StartQuizSessionResponse } from "@/app/api/kursus";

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
}

export interface UseQuizLockTimerOptions {
  courseId: number;
  type: string;       // "section" | "sub-section" | "sub-sub-section"
  itemId: number;
  onExpire?: () => void;  // Callback saat waktu hampir habis (≤5 detik)
}

export interface UseQuizLockTimerReturn {
  status: QuizLockStatus;
  remainingSeconds: number | null;
  restoredAnswers: RestoredAnswer[];
  error: string | null;
  start: () => Promise<boolean>;
}

export function useQuizLockTimer({
  courseId,
  type,
  itemId,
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
  const expireFiredRef = useRef(false);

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

    expireFiredRef.current = false;
    setRemainingSeconds(initialSeconds);

    intervalRef.current = setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev === null || prev <= 1) {
          if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
          }
          setStatus("expired");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, []);

  useEffect(() => {
    if (
      remainingSeconds !== null &&
      remainingSeconds <= 5 &&
      status === "started" &&
      !expireFiredRef.current
    ) {
      expireFiredRef.current = true;
      onExpireRef.current?.();
    }
  }, [remainingSeconds, status]);

  const start = useCallback(async (): Promise<boolean> => {
    if (status === "loading") return false;
    setStatus("loading");
    setError(null);
    expireFiredRef.current = false;

    try {
      const response: StartQuizSessionResponse = await startQuizSession(
        courseId,
        type,
        itemId
      );

      const data = (response as any).data ?? response;

      setRestoredAnswers(data.restored_answers ?? []);
      setStatus("started");
      startCountdown(data.remaining_seconds);
      return true;
    } catch (err: any) {
      // 422 → Quiz tanpa durasi, fallback ke flow lama
      if (err?.status === 422) {
        setStatus("no-duration");
        return true;
      }

      // 409 → Ada sesi aktif lain
      if (err?.status === 409) {
        setStatus("conflict");
        setError(
          err?.data?.meta?.error ??
            err?.data?.message ??
            "Anda memiliki sesi quiz yang sedang berlangsung."
        );
        return false;
      }

      // Error lain
      setStatus("error");
      setError(
        err?.data?.meta?.error ??
          err?.data?.message ??
          err?.message ??
          "Gagal memulai sesi quiz."
      );
      return false;
    }
  }, [courseId, type, itemId, status, startCountdown]);

  return {
    status,
    remainingSeconds,
    restoredAnswers,
    error,
    start,
  };
}
