"use client";

import { useExamStart } from "../hooks/useExamStart";
import Link from "next/link";
import { Button } from "@/features/shared/ui";
import { StudentDataState } from "@/features/student/dashboard-ui";

export function ExamOverview({ courseId, name, description, history }: {
  courseId: number;
  name?: string;
  description?: string;
  history: { id: number; score: number; date: string; result: string }[];
}) {
  const { start, pending, error } = useExamStart(courseId);

  if (!name && history.length === 0) return <StudentDataState state="empty" message="Informasi ujian belum tersedia." />;

  return (
    <div className="space-y-4">
      <section className="space-y-3 rounded-xl border border-line bg-surface p-5">
        <h2 className="text-lg font-semibold text-ink">Ujian Akhir</h2>
        {name && <p className="text-sm font-medium">{name}</p>}
        {description && <p className="whitespace-pre-wrap break-words text-sm text-muted-foreground">{description}</p>}
        {history.length > 0
          ? <Button asChild variant="outline" className="shadow-none"><Link href={`/kursus/${courseId}/exam/result`}>Lihat Hasil Ujian</Link></Button>
          : <Button disabled={pending} className="bg-navy800 shadow-none hover:bg-navy700" onClick={start}>{pending ? "Memulai…" : "Mulai Ujian"}</Button>}
        {error && <p role="alert" className="text-sm text-danger">{error}</p>}
      </section>
      {history.length > 0 && <section className="rounded-xl border border-line bg-surface p-5">
        <h2 className="text-base font-semibold text-ink">Riwayat Ujian</h2>
        <ul className="mt-3 divide-y divide-line">
          {history.map((item) => <li key={item.id} className="flex flex-wrap justify-between gap-2 py-2 text-sm">
            <span>{item.date}</span><span className="font-medium">{item.score}</span><span className="text-muted-foreground">{item.result}</span>
          </li>)}
        </ul>
      </section>}
    </div>
  );
}
