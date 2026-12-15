"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useState } from "react";
import { RiArrowRightLine, RiCalendarLine, RiDeleteBinLine, RiEditLine, RiFileListLine, RiLineChartLine, RiAddLine } from "@remixicon/react";
import Modal from "@/features/shared/components/Modal";
import EditForm from "@/features/shared/components/EditForm";
import PostFormPresence from "@/features/shared/components/PostFormPresence";
import type { DetailProps } from "../../types/detail";
import { displayDate, visibleRows } from "../../utils/detail";
import { DetailTable, iconButton, Pager, PanelTitle, primary, row, toolbar } from "./DetailControls";

const Chart = dynamic(() => import("react-apexcharts").then(mod => mod.default), { ssr: false });

export function PremiumMeetings({ model, item }: DetailProps) {
  const [requested, change] = useState(1);
  const { presences, classroom } = item;
  const { rows, page } = visibleRows(presences, requested);
  const total = classroom.student_count ?? item.students.length;
  const { modalMode, selectedMeeting } = model;
  return (
    <div id="pertemuan">
      <div className="grid gap-4 sm:gap-5 border-b border-line p-4 lg:grid-cols-[minmax(0,1.45fr)_minmax(320px,1fr)] sm:p-5">
        <section className="min-w-0 rounded-xl border border-line p-4 sm:p-5">
          <PanelTitle icon={<RiLineChartLine size={18} />} title="Statistik Kehadiran" />
          {presences.length ? (
            <Chart type="area" height={142} series={[{ name: "Kehadiran", data: presences.map(p => p.attendance_count ?? null) }]}
              options={{
                chart: { toolbar: { show: false }, zoom: { enabled: false }, fontFamily: "inherit" },
                colors: ["#1E3A8A"], stroke: { width: 2, curve: "straight" },
                fill: { type: "gradient", gradient: { opacityFrom: 0.24, opacityTo: 0 } },
                markers: { size: 4, colors: ["#fff"], strokeColors: "#1E3A8A" },
                dataLabels: { enabled: true, offsetY: -7, background: { enabled: false }, style: { fontSize: "12px" } },
                grid: { borderColor: "#E2E6EE" }, yaxis: { decimalsInFloat: 0, tickAmount: 3 },
                xaxis: { categories: presences.map(p => `P${p.week}`), labels: { hideOverlappingLabels: true } },
              }} />
          ) : <p className="grid min-h-32 place-items-center text-center !text-sm text-muted-foreground">Statistik akan muncul setelah pertemuan pertama.</p>}
        </section>
        <section className="rounded-xl border border-line p-4 sm:p-5">
          <PanelTitle icon={<RiFileListLine size={18} />} title="Kontrak Pertemuan" />
          <div className="grid grid-cols-2 gap-2.5">
            {[["Maksimal Izin", classroom.max_absent], ["Jumlah Pertemuan", presences.length]].map(([label, value]) => (
              <div key={label} className="rounded-lg border border-line bg-slate-50 p-3">
                <div className="text-sm text-muted-foreground">{label}</div><strong className="mt-1 block text-xl text-navy800">{value ?? "—"}</strong>
              </div>
            ))}
          </div>
          <div className="mt-2.5 flex flex-wrap items-center gap-2 rounded-lg border border-navy100 bg-navy50 p-3 text-sm">
            <RiCalendarLine size={18} className="text-navy800" /> Pertemuan Dimulai
            <strong className="ml-auto text-navy800">{classroom.start_date_formatted || displayDate(classroom.start_date)}</strong>
          </div>
        </section>
      </div>
      <div className={toolbar}>
        <h2 className="!text-base font-bold text-ink">Daftar Pertemuan
          <span className="ml-2 rounded-full bg-slate-100 px-2 py-1 text-xs font-normal text-muted-foreground">{presences.length} sesi tercatat</span>
        </h2>
        <button className={primary} onClick={() => model.handleOpenModal("create")}><RiAddLine size={18} /> Tambah Pertemuan</button>
      </div>
      <DetailTable headings={["No", "Pertemuan", "Tanggal", "Kehadiran", "Aksi"]}>
        {rows.map((presence, i) => (
          <tr key={presence.id} className={row}>
            <td className="!pl-5 text-muted-foreground">{(page - 1) * 4 + i + 1}</td>
            <td className="whitespace-nowrap font-semibold text-ink">Pertemuan {presence.week}</td>
            <td data-label="Tanggal">{presence.presence_date_formatted || displayDate(presence.presence_date)}</td>
            <td data-label="Kehadiran" className="whitespace-nowrap font-semibold">{presence.attendance_count ?? "—"} / {total}</td>
            <td className="sm:!pr-5"><div className="flex justify-end gap-1.5">
              <Link className={iconButton} title="Detail pertemuan" href={`${classroom.id}/${presence.id}`}><RiArrowRightLine size={18} /></Link>
              <button className={iconButton} title="Edit pertemuan" onClick={() => model.handleOpenModal("edit", presence)}><RiEditLine size={18} /></button>
              <button className={iconButton + " !text-danger"} title="Hapus pertemuan"
                onClick={() => model.handleOpenDeleteModal(() => model.handleDeletePresence(String(presence.id)))}><RiDeleteBinLine size={18} /></button>
            </div></td>
          </tr>
        ))}
      </DetailTable>
      <Pager total={presences.length} page={page} change={change} label="pertemuan" />
      <Modal title={modalMode === "edit" ? "Edit Pertemuan" : "Buat Presensi Baru"}
        isOpen={model.isModalOpen} onClose={model.handleCloseModal}>
        {modalMode === "edit" && selectedMeeting && <EditForm user={selectedMeeting} onSave={model.handleSaveMeeting} />}
        {modalMode === "create" && <PostFormPresence idClassroom={classroom.id} onSave={date => model.handleAddPresence(classroom.id, date)} />}
      </Modal>
    </div>
  );
}
