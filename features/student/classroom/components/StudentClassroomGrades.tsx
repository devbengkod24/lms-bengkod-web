"use client";

import { useStudentClassroomGrades } from "../hooks/useStudentClassroomGrades";


function letter(score: number | null) {
  if (score == null) return "—";
  const ranges: [number, string][] = [[85, "A"], [80, "AB"], [70, "B"], [65, "BC"], [55, "C"], [45, "D"]];
  return ranges.find(([minimum]) => score >= minimum)?.[1] ?? "E";
}

export default function StudentClassroomGrades({ classroomId }: { classroomId: string }) {
  const { score, state } = useStudentClassroomGrades(classroomId);

  return (
    <div className="flex items-center gap-2">
      {state === "ready" && <span className="grid size-8 shrink-0 place-items-center rounded-md bg-navy50 text-sm font-semibold text-navy800">{letter(score)}</span>}
      <div>
        <p className="text-xs text-muted-foreground">Nilai Akhir</p>
        <p className="text-sm font-semibold text-ink">
          {state === "loading" ? "Memuat…" : state === "error" ? "Gagal dimuat" : score ?? "—"}
        </p>
      </div>
    </div>
  );
}
