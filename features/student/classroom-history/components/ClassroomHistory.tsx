"use client";

import { useClassroomHistory } from "../hooks/useClassroomHistory";
import Link from "next/link";
import { RiArrowRightLine, RiBookOpenLine, RiLockLine } from "@remixicon/react";
import { StudentDataState, StudentPageHeader, StudentSearch } from "@/features/student/dashboard-ui";

export function ClassroomHistory() {
  const { state, query, setQuery, order, setOrder, matches, setState, setAttempt, classrooms } = useClassroomHistory();

  return (
    <div className="space-y-5">
      <section className="rounded-xl border border-line bg-surface">
        <div className="p-5 sm:p-6">
          <StudentPageHeader
            title="Riwayat Kelas"
            description="Daftar kelas yang sudah tidak aktif. Materi dan riwayat nilai dapat dibaca dalam mode hanya-baca."
            actions={<span className="inline-flex items-center gap-1.5 rounded-md border border-line bg-canvas px-2 py-1 text-xs text-text"><RiLockLine aria-hidden="true" className="size-4" />Mode Hanya-Baca</span>}
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-canvas/60 px-5 py-3">
          <StudentSearch value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari riwayat kelas…" aria-label="Cari riwayat kelas" />
          <select aria-label="Urutkan riwayat kelas" value={order} onChange={(event) => setOrder(event.target.value === "name" ? "name" : "default")} className="h-10 rounded-lg border border-lineStrong bg-surface px-3 text-sm text-ink">
            <option value="default">Urutan bawaan</option>
            <option value="name">Nama kelas A–Z</option>
          </select>
        </div>
      </section>
      {state === "loading" && <StudentDataState state="loading" message="Memuat riwayat kelas…" />}
      {state === "error" && <StudentDataState state="error" message="Riwayat kelas gagal dimuat. Periksa koneksi dan coba lagi." retry={() => {
        setState("loading");
        setAttempt((value) => value + 1);
      }} />}
      {state === "ready" && (matches.length ? (
        <>
          <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {matches.map((classroom) => (
              <li key={classroom.id} className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-line bg-surface">
                <div className="grid min-h-24 place-items-center bg-navy50">
                  <RiBookOpenLine aria-hidden="true" className="size-10 rounded-lg bg-surface p-2 text-navy800" />
                </div>
                <div className="flex flex-1 flex-col items-start gap-3 p-4">
                  {classroom.is_free && <span className="rounded-md bg-navy50 px-2 py-1 text-xs font-medium text-navy800">Gratis</span>}
                  <h2 className="break-words text-base font-semibold text-ink">{classroom.name}</h2>
                  <Link href={`/dashboard/student/classroom/${classroom.id}`}
                    className="mt-auto inline-flex min-h-9 w-full items-center justify-center gap-2 rounded-lg border border-blue-200 bg-[#EFF4FF] px-2 text-center text-xs font-medium text-navy800 hover:bg-navy100">
                    Buka Kelas (Read-Only) <RiArrowRightLine aria-hidden="true" className="size-4" />
                  </Link>
                </div>
              </li>
            ))}
          </ul>
          <p className="text-xs text-muted-foreground">Menampilkan {matches.length} dari {classrooms.length} kelas</p>
        </>
      ) : <StudentDataState state="empty" message={query ? "Tidak ada kelas yang cocok dengan pencarian." : "Belum ada kelas yang masuk riwayat."} />)}
    </div>
  );
}
