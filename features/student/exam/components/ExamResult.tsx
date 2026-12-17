"use client";

import { useExamResult } from "../hooks/useExamResult";
import Cookies from "js-cookie";
import Link from "next/link";
import { RiDownloadLine } from "@remixicon/react";
import { CountdownTimer } from "@/features/shared/components/CountDown";
import { StudentDataState } from "@/features/student/dashboard-ui";
import { Button } from "@/features/shared/ui";

export function ExamResult({ courseId }: { courseId: number }) {
  const { history, state, setState, setAttempt, pending, actionError, setActionError, retryAt, waitToRetry, now, handleAction, score, position, feedbackMissing, feedbackId } = useExamResult(courseId);

  return (
    <div className="flex min-h-dvh flex-col bg-surface text-ink">
      <header className="border-b border-line px-5 py-4 text-sm font-medium">Ujian Akhir</header>
      <main className="grid flex-1 place-items-center px-4 py-8">
        {state === "loading" ? <StudentDataState state="loading" message="Memuat hasil ujian…" />
          : state === "error" ? <StudentDataState state="error" message="Hasil ujian gagal dimuat. Periksa koneksi dan coba lagi." retry={() => {
            setState("loading");
            setAttempt((value) => value + 1);
          }} />
            : !history ? <StudentDataState state="empty" message="Belum ada hasil ujian." />
              : (
                <section className="w-full max-w-md text-center">
                  <h1 className="text-2xl font-semibold">Ujian Selesai!</h1>
                  <div className="relative mx-auto mt-7 h-28 w-56 overflow-hidden" role="img" aria-label={`Nilai ${score} dari 100`}>
                    <div className="absolute inset-x-0 top-0 aspect-square rounded-full"
                      style={{ background: `conic-gradient(from 270deg, #1E3A8A ${position}%, #E2E6EE ${position}% 50%, transparent 50%)` }} />
                    <div className="absolute inset-x-4 top-4 aspect-square rounded-full bg-surface" />
                    <p className="absolute inset-x-0 bottom-0 text-4xl font-semibold">{score}</p>
                  </div>
                  <p className="mt-4 text-sm text-muted-foreground">{history.correct_answers} dari {history.correct_answers + history.wrong_answers} jawaban benar</p>
                  <div className="mt-5 flex flex-wrap justify-center gap-2">
                    <Button variant="secondary" asChild className="h-[37px] min-w-[149px] rounded-md bg-gray-200 text-ink shadow-none hover:bg-gray-300"><Link href={`/kursus/${courseId}/artikel/0`}>Halaman Utama</Link></Button>
                    {score >= 75 ? feedbackMissing
                      ? <Button asChild className="bg-navy800 shadow-none hover:bg-navy700"><Link href="/feedback" onClick={() => {
                        Cookies.set("current_course_id", String(courseId), { expires: 7 });
                      }}>Berikan Feedback</Link></Button>
                      : <Button className="h-[37px] min-w-[142px] rounded-md bg-blue-800 shadow-none hover:bg-navy800" disabled={pending || feedbackId === undefined}
                        onClick={() => { void handleAction("certificate"); }}><RiDownloadLine aria-hidden="true" />Unduh Sertifikat</Button>
                      : <Button className="bg-navy800 shadow-none hover:bg-navy700" disabled={pending || waitToRetry}
                        onClick={() => { void handleAction("retake"); }}>Ulangi Ujian
                        {waitToRetry && <CountdownTimer datetime={`${history.date} ${history.end_time}`} durationMinutes={60} />}
                      </Button>}
                  </div>
                  {actionError && <p role="alert" className="mt-3 text-sm text-danger">{actionError}</p>}
                </section>
              )}
      </main>
    </div>
  );
}
