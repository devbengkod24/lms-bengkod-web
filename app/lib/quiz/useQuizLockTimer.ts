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
  start: () => Promise<void>;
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
          // onExpire dipanggil oleh useEffect yang watch remainingSeconds
          return 0;
        }

        const next = prev - 1;

        // Trigger auto-submit saat ≤5 detik tersisa
        if (next <= 5 && onExpireRef.current) {
          onExpireRef.current();
        }

        return next;
      });
    }, 1000);
  }, []);

  const start = useCallback(async () => {
    if (status === "loading") return;
    setStatus("loading");
    setError(null);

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
    } catch (err: any) {
      // 422 → Quiz tanpa durasi, fallback ke flow lama
      if (err?.status === 422) {
        setStatus("no-duration");
        return;
      }

      // 409 → Ada sesi aktif lain
      if (err?.status === 409) {
        setStatus("conflict");
        setError(err?.data?.message ?? "Anda memiliki sesi quiz yang sedang berlangsung.");
        return;
      }

      // Error lain
      setStatus("error");
      setError(err?.data?.message ?? err?.message ?? "Gagal memulai sesi quiz.");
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
