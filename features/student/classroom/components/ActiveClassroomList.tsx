"use client";

import { useState } from "react";
import { ClassroomListCard, Pager, visibleRows } from "@/features/shared/classroom";
import { StudentDataState, StudentPageHeader, StudentSearch } from "@/features/student/dashboard-ui";
import { classroomSchedule } from "../../dashboard/utils/activeClassrooms";
import { useActiveClassroomList } from "../hooks/useActiveClassroomList";
import { searchActiveClassrooms } from "../utils/activeClassroomList";

const pageSize = 5;

export function ActiveClassroomList() {
  const { rows, state, retry } = useActiveClassroomList();
  const [query, setQuery] = useState("");
  const [requested, setPage] = useState(1);
  const matches = searchActiveClassrooms(rows, query);
  const { rows: visible, page } = visibleRows(matches, requested, pageSize);

  function search(value: string) {
    setQuery(value);
    setPage(1);
  }

  return (
    <div className="min-w-0 space-y-5">
      <StudentPageHeader title="Kelas Aktif" description="Lihat jadwal dan buka kelas yang sedang Anda ikuti." />
      {state === "loading" && <StudentDataState state="loading" message="Memuat kelas aktif…" />}
      {state === "error" && <StudentDataState state="error" retry={retry}
        message="Daftar kelas aktif gagal dimuat. Periksa koneksi dan coba lagi." />}
      {state === "ready" && (rows.length === 0 ? (
        <StudentDataState state="empty" message="Belum ada kelas aktif yang Anda ikuti." />
      ) : (
        <section aria-label="Daftar kelas aktif" className="overflow-hidden rounded-xl border border-line bg-surface">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3 sm:px-6">
            <p className="!text-sm font-medium text-ink">{rows.length} kelas aktif</p>
            <StudentSearch value={query} onChange={event => search(event.target.value)}
              aria-label="Cari nama kelas" placeholder="Cari nama kelas…" />
          </div>
          {visible.length > 0 ? (
            <ul className="divide-y divide-line">
              {visible.map(item => {
                const info = [item.period_label, item.classroom_category_name].filter(Boolean).join(" · ");
                return <ClassroomListCard key={item.id} name={item.name} active
                  href={`/dashboard/student/classroom/${item.id}`} info={info}
                  schedule={classroomSchedule(item)} room={item.room} />;
              })}
            </ul>
          ) : (
            <div role="status" className="px-4 py-12 text-center text-sm text-muted-foreground">
              Tidak ada kelas yang cocok dengan pencarian.
              <button type="button" className="mx-auto mt-3 block font-semibold text-navy800 hover:underline"
                onClick={() => search("")}>Hapus pencarian</button>
            </div>
          )}
          {matches.length > pageSize && <Pager total={matches.length} size={pageSize} page={page} change={setPage} label="kelas" />}
        </section>
      ))}
    </div>
  );
}
