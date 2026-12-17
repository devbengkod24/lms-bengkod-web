"use client";

import { useEnrollPath } from "../hooks/useEnrollPath";
import Link from "next/link";
import { RiArrowRightLine, RiRoadMapLine } from "@remixicon/react";
import { StudentDataState, StudentSearch } from "@/features/student/dashboard-ui";
import { EnrollmentHeader } from "./EnrollmentHeader";

export function EnrollPath() {
  const { router, error, setError, query, setQuery, setAttempt, visible, search } = useEnrollPath();

  return (
    <div className="space-y-5">
      <EnrollmentHeader step={1} title="Pilih Learning Path" description="Pilih jalur pembelajaran sebelum memilih jadwal kelas yang tersedia." />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <StudentSearch value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari learning path…" aria-label="Cari learning path pendaftaran" />
        {visible && <span className="text-sm text-muted-foreground">{visible.length} jalur tersedia</span>}
      </div>
      {error ? <StudentDataState state="error" message={error} retry={() => {
        setError("");
        setAttempt((value) => value + 1);
      }} /> : !visible ? <StudentDataState state="loading" message="Memuat pilihan learning path…" />
        : !visible.length ? <StudentDataState state="empty" message={search ? "Tidak ada jalur yang cocok dengan pencarian." : "Belum ada jalur yang tersedia untuk pendaftaran ini."} />
          : (
            <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {visible.map((path) => (
                <li key={path.id} className="flex flex-col items-start gap-3 rounded-xl border border-line bg-surface p-5">
                  <div className="flex w-full items-center justify-between">
                    <RiRoadMapLine aria-hidden="true" className="size-9 rounded-lg bg-navy50 p-2 text-navy800" />
                    <span className="rounded-md bg-navy50 px-2 py-1 text-xs font-medium text-navy800">{path.total_classrooms} Kelas</span>
                  </div>
                  <h2 className="text-base font-semibold text-ink">{path.path_name}</h2>
                  {path.description_path && <p className="text-sm text-muted-foreground">{path.description_path}</p>}
                  <Link data-student-action className="mt-auto inline-flex h-8 min-w-[109px] items-center justify-center gap-2 rounded-lg border border-blue-200 bg-[#EFF4FF] px-3 text-xs font-semibold text-navy800 hover:bg-navy100" href={`/dashboard/student/enroll/${path.id}`}>
                    Pilih Jalur <RiArrowRightLine aria-hidden="true" className="size-4" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
    </div>
  );
}
