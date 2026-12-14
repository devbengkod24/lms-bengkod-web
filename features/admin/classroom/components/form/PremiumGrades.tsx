"use client";

import type { ReactNode } from "react";
import { gradeTotals } from "../../utils/classroomForm";
import { columns, NumericField, section, SectionTitle, type FormFields } from "./FormFields";

function GradeGroup({ number, title, description, total, children }: {
  number: number;
  title: string;
  description: string;
  total: number;
  children: ReactNode;
}) {
  return (
    <div className="rounded-lg border border-line bg-slate-50 p-4">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
        <div className="flex gap-2.5">
          <span className="grid size-5 shrink-0 place-items-center rounded border border-navy100 bg-navy50 text-xs font-semibold text-navy800">
            {number}
          </span>
          <div>
            <h3 className="!text-[13px] font-semibold leading-5 text-ink">{title}</h3>
            <p className="mt-0.5 !text-xs leading-[18px] text-slate-500">{description}</p>
          </div>
        </div>
        <span aria-live="polite" className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold leading-4 ${total === 100
          ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "border-red-200 bg-red-50 text-red-700"}`}>
          Total: {total}% {total === 100 ? "✓" : "(Harus 100%)"}
        </span>
      </div>
      {children}
    </div>
  );
}

export function PremiumGrades(fields: FormFields) {
  const { finalGradeSum, classAssignmentSum } = gradeTotals(fields.formData);
  return (
    <section className={section}>
      <SectionTitle>Konfigurasi Penilaian &amp; Bobot</SectionTitle>
      <div className="space-y-3.5">
        <GradeGroup number={1} title="Bobot Penilaian Akhir (Final Grade Weight)" total={finalGradeSum}
          description="Perbandingan bobot antara Nilai Kursus LMS (Materi/Quiz) dan Nilai Akumulasi Kelas (Tugas + UTS + UAS).">
          <div className={columns}>
            <NumericField {...fields} id="course_percent" label="Course / Kursus LMS (%)" placeholder="60" help="Kontribusi nilai aktivitas materi & quiz LMS" />
            <NumericField {...fields} id="assignment_percent" label="Assignment / Nilai Kelas (%)" placeholder="40" help="Kontribusi nilai akumulasi Tugas + UTS + UAS" />
          </div>
        </GradeGroup>
        <GradeGroup number={2} title="Rincian Komponen Tugas Kelas (Assignment Components)" total={classAssignmentSum}
          description="Perbandingan bobot komponen di dalam nilai tugas kelas (Assignment).">
          <div className="grid gap-4 sm:grid-cols-3">
            <NumericField {...fields} id="task_percent" label="Tugas Harian (%)" placeholder="40" help="Persentase dari total tugas kelas" />
            <NumericField {...fields} id="uts_percent" label="UTS (%)" placeholder="30" help="Ujian Tengah Semester" />
            <NumericField {...fields} id="uas_percent" label="UAS (%)" placeholder="30" help="Ujian Akhir Semester" />
          </div>
        </GradeGroup>
      </div>
    </section>
  );
}
