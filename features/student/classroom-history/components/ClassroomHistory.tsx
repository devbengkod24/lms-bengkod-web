"use client";

import { useRef } from "react";
import Pagination from "@/features/shared/components/PaginationCustom";
import { StudentDataState, StudentPageHeader, StudentSearch } from "@/features/student/dashboard-ui";
import { useClassroomHistory } from "../hooks/useClassroomHistory";
import type { HistoryOrder } from "../types/classroomHistory";
import { HistoryCard } from "./HistoryCard";

const selectStyle = "h-10 min-w-0 rounded-lg border border-lineStrong bg-surface px-3 text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy700";

export function ClassroomHistory() {
  const { state, retry, filters, updateFilters, page, setPage, result, total } = useClassroomHistory();
  const list = useRef<HTMLUListElement>(null);

  return (
    <div className="space-y-5">
      <StudentPageHeader title="Riwayat Kelas"
        description="Lihat kembali materi dan nilai dari kelas sebelumnya. Kelas ini hanya dapat dibaca."
        actions={state === "ready" && (
          <span className="rounded-full bg-navy50 px-3 py-1 text-sm font-medium text-navy800">{total} kelas</span>
        )}
      />
      {state === "loading" && <StudentDataState state="loading" message="Memuat riwayat kelas…" />}
      {state === "error" && <StudentDataState state="error" message="Riwayat kelas gagal dimuat. Periksa koneksi dan coba lagi." retry={retry} />}
      {state === "ready" && (total === 0 ? (
        <StudentDataState state="empty" message="Belum ada kelas yang masuk riwayat." />
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-3">
            <StudentSearch value={filters.query} onChange={event => updateFilters({ query: event.target.value })}
              className="sm:mr-auto" placeholder="Cari nama kelas…" aria-label="Cari nama kelas" />
            <select aria-label="Urutkan riwayat kelas" value={filters.order}
              onChange={event => updateFilters({ order: event.target.value as HistoryOrder })}
              className={`${selectStyle} w-full sm:w-auto`}>
              <option value="latest">Terbaru</option>
              <option value="oldest">Terlama</option>
              <option value="name">Nama kelas A–Z</option>
            </select>
          </div>
          {result.count === 0 ? (
            <StudentDataState state="empty" message="Tidak ada kelas yang cocok. Coba kata kunci lain." />
          ) : (
            <>
              <ul ref={list} tabIndex={-1} aria-label="Daftar riwayat kelas"
                className="scroll-mt-4 divide-y divide-line rounded-xl border border-line bg-surface outline-none">
                {result.items.map(item => <HistoryCard key={item.id} classroom={item} />)}
              </ul>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p role="status" className="!text-sm text-muted-foreground">
                  Menampilkan {result.start}–{result.start + result.items.length - 1} dari {result.count} kelas
                </p>
                {result.pages > 1 && <Pagination currentPage={page} totalPages={result.pages} setCurrentPage={next => {
                  if (next === page) return;
                  setPage(next);
                  list.current?.focus({ preventScroll: true });
                  list.current?.scrollIntoView({ block: "start" });
                }} />}
              </div>
            </>
          )}
        </>
      ))}
    </div>
  );
}
