"use client";

import { useState } from "react";
import type { AbsenceModel } from "../AbsenceContent";
import { visibleAbsences } from "../../utils/management";
import { AbsenceToolbar, AbsencePager } from "./AbsenceControls";
import { AbsenceTable } from "./AbsenceTable";

function Summary({ stats }: { stats: AbsenceModel["stats"] }) {
  const cards = [
    { title: "Total Pengajuan", value: stats.totalAll, note: "Semua kelas" },
    { title: "Menunggu", value: stats.totalMenunggu, note: "Perlu verifikasi" },
    { title: "Diterima", value: stats.totalApproved, note: "Pengajuan disetujui" },
    { title: "Ditolak", value: stats.totalRejected, note: "Pengajuan ditolak" },
  ];
  return (
    <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {cards.map(({ title, value, note }) => (
        <div key={title} className="rounded-xl border border-line bg-white p-3 sm:p-4">
          <dt className="text-sm text-slate-500">{title}</dt>
          <dd className="mt-1 text-2xl font-bold leading-7 tabular-nums">{value}</dd>
          <dd className="mt-1.5 text-[13px] leading-5 text-slate-500">{note}</dd>
        </div>
      ))}
    </dl>
  );
}

export function AbsenceManagement({ model }: { model: AbsenceModel }) {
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
        <AbsenceTable key={type} model={model} rows={rows} type={type} />
        <AbsencePager model={model} type={type} count={rows.length} />
      </div>
    </section>
  );
}
