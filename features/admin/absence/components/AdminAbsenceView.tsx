"use client";

import { useState } from "react";
import { RiArchiveLine, RiCheckboxCircleLine, RiTimeLine, RiCloseCircleLine } from "@remixicon/react";
import type { AbsenceModel } from "@/features/shared/absence";
import { visibleAbsences } from "../utils/absence";
import { AbsenceToolbar, AbsencePager } from "./AbsenceControls";
import { AdminAbsenceTable } from "./AdminAbsenceTable";

function Summary({ stats }: { stats: AbsenceModel["stats"] }) {
  const cards = [
    { title: "Total Pengajuan", value: stats.totalAll, note: "Semua kelas", Icon: RiArchiveLine,
      color: "border-navy100 bg-navy50 text-navy800" },
    { title: "Menunggu", value: stats.totalMenunggu, note: "Perlu verifikasi", Icon: RiTimeLine,
      color: "border-amber-200 bg-amber-50 text-amber-600" },
    { title: "Diterima", value: stats.totalApproved, note: "Pengajuan disetujui", Icon: RiCheckboxCircleLine,
      color: "border-emerald-200 bg-emerald-50 text-emerald-600" },
    { title: "Ditolak", value: stats.totalRejected, note: "Pengajuan ditolak", Icon: RiCloseCircleLine,
      color: "border-red-200 bg-red-50 text-red-600" },
  ];
  return (
    <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {cards.map(({ title, value, note, Icon, color }) => (
        <div key={title} className="relative rounded-xl border border-line bg-white p-3 sm:p-4">
          <dt className="text-sm text-slate-500">{title}</dt>
          <dd className="mt-1 pr-8 text-2xl font-bold leading-7 tabular-nums">
            {value}
            <span className={`absolute right-2 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-lg border sm:right-4 sm:size-10 ${color}`}>
              <Icon size={18} aria-hidden />
            </span>
          </dd>
          <dd className="mt-1.5 text-[13px] leading-5 text-slate-500">{note}</dd>
        </div>
      ))}
    </dl>
  );
}

export function AdminAbsenceView({ model }: { model: AbsenceModel }) {
  const [type, setType] = useState("");
  const rows = visibleAbsences(model.list.filteredData, type);
  return (
    <section className="min-w-0 space-y-4 text-ink">
      <header>
        <h1 className="!text-2xl font-bold leading-8">Pengajuan Izin Mahasiswa</h1>
        <p className="mt-1 !text-sm leading-5 text-slate-500">Verifikasi pengajuan izin dan sakit kehadiran mahasiswa per pertemuan</p>
      </header>
      <Summary stats={model.stats} />
      <div className="overflow-hidden rounded-xl border border-line bg-white">
        <AbsenceToolbar model={model} type={type} setType={setType} />
        <AdminAbsenceTable key={type} model={model} rows={rows} type={type} />
        <AbsencePager model={model} type={type} count={rows.length} />
      </div>
    </section>
  );
}
