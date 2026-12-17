"use client";

import { startExam } from "../services/exam";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { getApiErrorMessage } from "@/app/lib/apiErrors";

export function useExamStart(courseId: number) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function start() {
    if (pending) return;
    setError("");
    setPending(true);
    try {
      await startExam(courseId);
      router.push(`/kursus/${courseId}/exam`);
    } catch (failure) {
      setError(getApiErrorMessage(failure, "Ujian gagal dimulai. Silakan coba lagi."));
      setPending(false);
    }
  }

  return { start, pending, error };
}
