"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CountdownTimer } from "@/features/shared/components/CountDown";
import { Button } from "@/features/shared/ui";
import ConfirmModal from "@/features/shared/components/ConfirmModal";
import { StudentDataState } from "@/features/student/dashboard-ui";
import { useRunningExam } from "../hooks/useRunningExam";

export function RunningExam({ courseId }: { courseId: number }) {
  const router = useRouter();
  const params = useSearchParams();
  const requested = Number(params.get("page"));
  const page = Number.isSafeInteger(requested) && requested > 0 ? requested : 1;
  const [confirm, setConfirm] = useState(false);
  const { exam, error, actionError, failedAnswers, loaded, saving, finishing, select, finish, retry } = useRunningExam(courseId, page);
  const question = loaded ? exam?.exams?.data?.[0] : undefined;
  const failedAnswer = failedAnswers.find((item) => item.questionId === question?.question_id);
  const otherPages = failedAnswers.filter((item) => item.page !== page).map((item) => item.page);
  const finishDisabled = saving || finishing || !question || Boolean(error) || failedAnswers.length > 0;
  const lastPage = exam?.exams?.last_page ?? 0;

  useEffect(() => {
    const goBack = () => router.replace(`/kursus/${courseId}/artikel/0`);
    window.addEventListener("popstate", goBack);
    return () => window.removeEventListener("popstate", goBack);
  }, [courseId, router]);

  function navigate(next: number) {
    if (next < 1 || next > lastPage) return;
    const query = new URLSearchParams(params.toString());
    query.set("page", String(next));
    router.push(`?${query.toString()}`);
  }

  return (
    <div className="flex min-h-dvh flex-col bg-surface text-ink">
      <header className="flex min-h-14 flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3 sm:px-6">
        <h1 className="text-sm font-medium">{exam?.course ? `Ujian Akhir · ${exam.course}` : "Ujian Akhir"}</h1>
        {exam?.start_time && <div className="font-mono font-semibold text-navy800"><CountdownTimer datetime={exam.start_time} durationMinutes={exam.duration} /></div>}
      </header>
      <main className="mx-auto grid w-full max-w-6xl flex-1 content-start gap-6 px-4 py-6 sm:px-6 md:grid-cols-[minmax(0,1fr)_240px]">
        {error ? <StudentDataState state="error" message={error} retry={retry} /> : !loaded ? <StudentDataState state="loading" message="Memuat soal ujian…" />
          : !question ? <StudentDataState state="empty" message="Soal ujian belum tersedia." />
            : <fieldset disabled={saving || finishing} className="min-w-0 space-y-3">
              <legend className="mb-4 break-words text-sm font-medium text-ink">{page}. {question.question}</legend>
              {question.answers.map((answer) => (
                <label key={answer.answer_id} className="flex items-start gap-2 text-sm">
                  <input type="radio" name="exam-choice" className="mt-0.5 size-4 shrink-0 accent-navy800" checked={failedAnswer ? failedAnswer.answerId === answer.answer_id : answer.selected}
                    onChange={() => { void select(question.question_id, answer.answer_id); }} />
                  <span>{answer.answer}</span>
                </label>
              ))}
              {failedAnswer && (
                <div className="space-y-2">
                  <p role="alert" className="text-sm text-danger">Jawaban belum tersimpan. Periksa koneksi lalu coba simpan lagi.</p>
                  <Button type="button" variant="secondary" onClick={() => { void select(failedAnswer.questionId, failedAnswer.answerId); }}>
                    Coba simpan lagi
                  </Button>
                </div>
              )}
              {actionError && <p role="alert" className="text-sm text-danger">{actionError}</p>}
            </fieldset>}
        {lastPage > 0 && <nav aria-label="Nomor soal ujian" className="grid grid-cols-5 content-start gap-2">
          {Array.from({ length: lastPage }, (_, index) => index + 1).map((number) => (
            <button type="button" key={number} aria-current={page === number ? "step" : undefined} aria-label={`Soal ${number}`}
              disabled={saving || finishing} onClick={() => navigate(number)}
              className={`min-h-9 rounded-md text-sm ${page === number ? "bg-navy800 font-semibold text-white" : "bg-canvas text-ink hover:bg-navy50"}`}>
              {number}
            </button>
          ))}
          {otherPages.length > 0 && (
            <p role="alert" className="col-span-full text-sm text-danger">
              Jawaban soal nomor {otherPages.join(", ")} belum tersimpan. Buka soal tersebut dan coba simpan lagi.
            </p>
          )}
        </nav>}
      </main>
      {lastPage > 0 && (
        <footer className="border-t border-line">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-6">
            <Button variant="outline" className="h-10 min-w-[108px] rounded-lg shadow-none sm:w-40" disabled={page <= 1 || saving || finishing} onClick={() => navigate(page - 1)}>Sebelumnya</Button>
            {page < lastPage ? <Button variant="outline" className="h-10 min-w-[108px] rounded-lg shadow-none sm:w-40" disabled={saving || finishing} onClick={() => navigate(page + 1)}>Selanjutnya</Button>
              : <Button className="h-10 min-w-[108px] rounded-lg bg-navy800 shadow-none hover:bg-navy700 sm:w-40" disabled={finishDisabled} onClick={() => setConfirm(true)}>Selesai</Button>}
          </div>
        </footer>
      )}
      <ConfirmModal isOpen={confirm && !finishDisabled} isLoading={finishing} title="Kumpulkan Ujian?"
        message="Jawaban tidak dapat diubah setelah dikumpulkan." cancelText="Kembali" confirmText="Kumpulkan"
        onClose={() => { if (!finishing) setConfirm(false); }}
        onConfirm={() => { setConfirm(false); void finish(); }} />
    </div>
  );
}
