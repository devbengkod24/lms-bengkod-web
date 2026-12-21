"use client";

import { useEffect } from "react";
import type { ClassroomListModel } from "../../hooks/useClassroomList";
import { RiSearchLine } from "@remixicon/react";
import type { Classroom, TeachingRole } from "../../types";
import { classesPerPage, classTabs, teachingList, type ClassTab } from "../../utils/teachingList";
import { Pager, secondary } from "../detail/DetailControls";
import { TeachingClassroomCard } from "./TeachingClassroomCard";

interface Props {
  table: ClassroomListModel["table"];
  role: TeachingRole;
  classes: Classroom[];
  error: string | null;
  retry: () => void;
}

export function TeachingClassroomList({ table, role, classes, error, retry }: Props) {
  const lecturer = role === "lecture";
  const { searchInput: input, setSearchInput: setInput, search, filters, page: requested, setPage, replacePage } = table;
  const tab: ClassTab = filters.status === "active" || filters.status === "inactive" ? filters.status : "all";
  const { rows, page, counts } = teachingList(classes, search, tab, requested);

  useEffect(() => {
    if (!error && page !== requested) replacePage(page);
  }, [error, page, requested, replacePage]);

  const total = counts[tab];
  const empty = !classes.length
    ? `Belum ada kelas yang Anda ${lecturer ? "ampu" : "dampingi"}.`
    : search.trim() ? "Tidak ada kelas yang cocok dengan pencarian dan status ini."
    : `Belum ada kelas ${tab === "active" ? "aktif" : "nonaktif"}.`;

  return (
    <div className="min-w-0 space-y-5">
      <header>
        <h1 className="!text-2xl font-bold tracking-tight text-ink">{lecturer ? "Kelas yang Diampu" : "Kelas yang Didampingi"}</h1>
        <p className="mt-1 !text-sm text-muted-foreground">Lihat jadwal dan kelola aktivitas pembelajaran kelas Anda.</p>
      </header>
      {error ? (
        <div role="alert" className="rounded-2xl border border-line bg-white p-6 text-center text-sm">
          {error}. <button type="button" className={secondary + " ml-2"} onClick={retry}>Coba lagi</button>
        </div>
      ) : (
        <section aria-label="Daftar kelas" className="overflow-hidden rounded-2xl border border-line bg-white shadow-sm">
          <div className="flex flex-col-reverse gap-2 border-b border-line px-4 pt-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:gap-5 lg:pt-0">
            <div role="group" aria-label="Status kelas" className="flex justify-between gap-1 sm:justify-start sm:gap-6">
              {classTabs.map(({ id, label }) => (
                <button key={id} type="button" aria-pressed={tab === id} onClick={() => id === tab ? setPage(1) : table.setFilter("status", id)}
                  className={`flex min-h-12 items-center gap-1 border-b-2 text-xs font-medium focus-visible:outline-offset-[-3px] sm:gap-2 sm:text-sm lg:min-h-16 ${tab === id
                    ? "border-navy800 font-semibold text-navy800" : "border-transparent text-muted-foreground hover:text-navy800"}`}>
                  {label}
                  <span className={`rounded-full px-1.5 text-xs leading-5 tabular-nums ${tab === id ? "bg-navy50" : "bg-slate-100"}`}>{counts[id]}</span>
                </button>
              ))}
            </div>
            <label className="relative lg:w-72">
              <RiSearchLine size={17} aria-hidden className="absolute left-3 top-2.5 text-slate-400" />
              <input type="search" aria-label="Cari nama kelas" placeholder="Cari nama kelas..." value={input}
                onChange={event => setInput(event.target.value)}
                className="h-9 w-full rounded-lg border border-line bg-slate-50 pl-9 pr-3 text-sm text-ink outline-none focus:border-navy700 focus:ring-2 focus:ring-navy100" />
            </label>
          </div>
          {rows.length ? (
            <ul className="divide-y divide-line">
              {rows.map(item => <TeachingClassroomCard key={item.id} item={item} role={role} />)}
            </ul>
          ) : (
            <div role="status" className="px-4 py-12 text-center text-sm text-muted-foreground">
              {empty}
              {classes.length > 0 && (
                <button type="button" className="mx-auto mt-3 block font-semibold text-navy800 hover:underline"
                  onClick={table.resetTable}>
                  Tampilkan semua kelas
                </button>
              )}
            </div>
          )}
          {total > classesPerPage && <Pager total={total} size={classesPerPage} page={page} change={setPage} label="kelas" />}
        </section>
      )}
    </div>
  );
}
