"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { RiArrowRightSLine, RiFileList3Line, RiSearchLine, RiTimeLine } from "@remixicon/react";
import { CATEGORY_FILTERS, getTypeLabel } from "@/features/shared/classroom";
import { StudentSearch } from "@/features/student/dashboard-ui";
import type { ClassroomAssignmentSummary } from "../types";
import { assignmentList, type AssignmentFilter, type assignmentRow } from "../utils/assignmentList";

const statuses = {
  upcoming: { label: "Belum Dibuka", color: "bg-slate-100 text-slate-700" },
  open: { label: "Belum Dikumpulkan", color: "bg-amber-50 text-amber-800" },
  submitted: { label: "Sudah Dikumpulkan", color: "bg-blue-50 text-blue-800" },
  graded: { label: "Sudah Dinilai", color: "bg-emerald-50 text-emerald-800" },
  overdue: { label: "Tenggat Terlewat", color: "bg-red-50 text-red-800" },
};

function AssignmentRow({ row, classroomId, readOnly }: { readOnly: boolean; row: ReturnType<typeof assignmentRow>; classroomId: string }) {
  const { item, state, start, deadline, dueToday } = row;
  const status = readOnly && (state === "open" || state === "upcoming" || state === "overdue")
    ? { label: "Tidak Dikumpulkan", color: "bg-slate-100 text-slate-700" }
    : statuses[state];
  const emphasis = readOnly ? "text-muted-foreground" : state === "overdue" ? "text-red-700" : dueToday && !readOnly ? "text-amber-800" : "text-text";
  return (
    <li>
      <Link
        href={`/dashboard/student/classroom/${classroomId}/assignment/${item.id}`}
        className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 rounded-xl px-2 py-4 hover:bg-navy50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-navy700 sm:px-3 md:grid-cols-[auto_minmax(0,1fr)_auto_auto]"
      >
        <RiFileList3Line aria-hidden="true" className="size-10 self-start rounded-xl bg-navy50 p-2.5 text-navy800 md:self-center" />
        <div className="min-w-0 space-y-1.5">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <p className="text-sm font-semibold leading-5 text-ink [overflow-wrap:anywhere]">{item.title}</p>
            {item.type && (
              <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                {getTypeLabel(item.type.toUpperCase())}
              </span>
            )}
          </div>
          {(start || deadline) && (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs leading-4 text-muted-foreground">
              {deadline && (
                <span className={`flex items-center gap-1 font-medium ${emphasis}`}>
                  <RiTimeLine aria-hidden="true" className="size-3.5 shrink-0" />
                  {dueToday && !readOnly ? "Tenggat hari ini, " : "Tenggat "}{deadline}
                </span>
              )}
              {start && <span>{state === "upcoming" ? "Dibuka" : "Diberikan"} {start}</span>}
            </div>
          )}
        </div>
        <span className={`col-start-2 w-fit rounded-md px-2.5 py-1 text-xs font-medium md:col-start-3 ${status.color}`}>
          {status.label}
        </span>
        <RiArrowRightSLine aria-hidden="true" className="col-start-3 row-start-1 row-span-2 size-5 text-muted-foreground md:col-start-4 md:row-span-1" />
      </Link>
    </li>
  );
}

function EmptyAssignments({ filtered }: { filtered: boolean }) {
  const Icon = filtered ? RiSearchLine : RiFileList3Line;
  return (
    <div role="status" className="border-t border-line px-4 py-10 text-center">
      <Icon aria-hidden="true" className="mx-auto mb-3 size-12 rounded-2xl bg-navy50 p-3 text-navy800" />
      <p className="text-sm font-semibold text-ink">{filtered ? "Tugas tidak ditemukan" : "Belum ada tugas"}</p>
      <p className="mt-1 text-sm text-muted-foreground">
        {filtered ? "Coba kata kunci lain atau ubah filter jenis tugas." : "Tugas dari pengajar akan muncul di sini."}
      </p>
    </div>
  );
}

export default function StudentClassroomAssignment({ assignments = [], classroomId, readOnly = false }: {
  readOnly?: boolean;
  assignments?: ClassroomAssignmentSummary[];
  classroomId: string;
}) {
  const [filter, setFilter] = useState<AssignmentFilter>("all");
  const [query, setQuery] = useState("");
  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const { counts, results } = assignmentList(assignments, filter, query, now);

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label="Jenis tugas" className="flex w-full overflow-x-auto rounded-xl bg-slate-100 p-1 sm:w-auto">
          {CATEGORY_FILTERS.map(({ id: value, label }) => (
            <button
              type="button" key={value} aria-pressed={filter === value} onClick={() => setFilter(value)}
              className={`flex h-8 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-1 text-xs font-medium focus-visible:ring-2 focus-visible:ring-navy700 sm:flex-none sm:px-3 sm:text-[13px] ${filter === value ? "bg-white text-navy800 shadow-sm" : "text-text hover:text-navy800"}`}
            >
              {value === "task" ? "Tugas" : label}
              <span className="text-xs tabular-nums text-muted-foreground">{counts[value]}</span>
            </button>
          ))}
        </div>
        <StudentSearch aria-label="Cari tugas kelas" placeholder="Cari tugas kelas…" value={query} onChange={event => setQuery(event.target.value)} />
      </div>
      {results.length ? (
        <ul className="divide-y divide-slate-100 border-t border-line">
          {results.map(row => <AssignmentRow readOnly={readOnly} key={row.item.id} row={row} classroomId={classroomId} />)}
        </ul>
      ) : readOnly && !assignments.length ? <p className="py-8 text-center text-sm text-muted-foreground">Tidak ada tugas di kelas ini.</p> : <EmptyAssignments filtered={assignments.length > 0} />}
    </section>
  );
}
