"use client";

import { useState } from "react";
import Link from "next/link";
import { RiArrowRightSLine, RiFileList3Line } from "@remixicon/react";
import { getTypeLabel } from "@/features/shared/classroom";
import { StudentSearch } from "@/features/student/dashboard-ui";
import type { ClassroomAssignmentSummary } from "../types";

const filters = [
  { value: "all", label: "Semua" },
  { value: "open", label: "Belum Dikerjakan" },
  { value: "submitted", label: "Sudah Dikumpulkan" },
] as const;

function submitted(item: ClassroomAssignmentSummary) {
  return Boolean(item.is_uploaded || item.tasks?.is_submitted || item.submission_id ||
    item.status === "SUBMITTED" || item.status === "GRADED" || item.status === "PENDING_GRADING");
}

function formatDate(value?: string) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) ? date.toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Jakarta" }) : null;
}

export default function StudentClassroomAssignment({ assignments = [], classroomId }: {
  assignments?: ClassroomAssignmentSummary[];
  classroomId: string;
}) {
  const [filter, setFilter] = useState<typeof filters[number]["value"]>("all");
  const [query, setQuery] = useState("");
  const submittedCount = assignments.filter(submitted).length;
  const counts = { all: assignments.length, submitted: submittedCount, open: assignments.length - submittedCount };
  const results = assignments.filter((item) => (
    (filter === "all" || submitted(item) === (filter === "submitted")) &&
    item.title.toLocaleLowerCase("id-ID").includes(query.trim().toLocaleLowerCase("id-ID"))
  ));

  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label="Status tugas" className="flex flex-wrap gap-2">
          {filters.map(({ value, label }) => (
            <button type="button" key={value} aria-pressed={filter === value} onClick={() => setFilter(value)}
              className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium ${filter === value ? "border-navy800 bg-navy800 text-white" : "border-line bg-canvas text-text hover:bg-navy50"}`}>
              {label} <span className="ml-1">{counts[value]}</span>
            </button>
          ))}
        </div>
        <StudentSearch aria-label="Cari tugas kelas" placeholder="Cari tugas kelas…" value={query} onChange={(event) => setQuery(event.target.value)} />
      </div>
      {results.length ? (
        <ul className="divide-y divide-line border-t border-line">
          {results.map((item) => {
            const start = formatDate(item.start_time);
            const deadline = formatDate(item.end_time || item.deadline);
            const done = submitted(item);
            const confirmed = item.tasks?.is_submitted || item.status === "GRADED";
            return (
              <li key={item.id}>
                <Link href={`/dashboard/student/classroom/${classroomId}/assignment/${item.id}`} className="flex flex-wrap items-center gap-3 px-2 py-3 hover:bg-navy50">
                  <RiFileList3Line aria-hidden="true" className="size-9 shrink-0 rounded-lg bg-navy50 p-2 text-navy800" />
                  <div className="min-w-0 flex-1">
                    <p className="break-words text-sm font-semibold text-ink">
                      {item.title}{item.type && <span className="ml-2 inline-block rounded-md bg-navy50 px-2 py-0.5 text-xs text-navy800">{getTypeLabel(item.type.toUpperCase())}</span>}
                    </p>
                    {(start || deadline) && <p className="mt-1 text-xs text-muted-foreground">{[start && `Diberikan ${start}`, deadline && `Tenggat ${deadline}`].filter(Boolean).join(" · ")}</p>}
                  </div>
                  <div className="ml-12 flex items-center gap-2 sm:ml-0">
                    <span className={`rounded-md px-2 py-1 text-xs font-medium ${done ? "bg-green-50 text-success" : "bg-dangerBg text-danger"}`}>
                      {confirmed ? "Sudah Dikonfirmasi" : done ? "Sudah Dikumpulkan" : "Belum Dikerjakan"}
                    </span>
                    <RiArrowRightSLine aria-hidden="true" className="size-4 text-navy800" />
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      ) : <p className="py-6 text-center text-sm text-muted-foreground">{assignments.length ? "Tidak ada tugas yang cocok dengan filter." : "Belum ada tugas pada kelas ini."}</p>}
    </section>
  );
}
