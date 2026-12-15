"use client";

import { ClassroomDialogs, type ClassroomDetailModel } from "@/features/shared/classroom";
import type { ClassroomHistory } from "../../hooks/useClassroomHistory";
import { ClassroomHistoryActions } from "./ClassroomHistoryActions";
import { PremiumOverview } from "./PremiumOverview";
import { PremiumMeetings } from "./PremiumMeetings";
import { PremiumStudents } from "./PremiumStudents";
import { PremiumAssignments } from "./PremiumAssignments";
import { PremiumAnnouncements } from "./PremiumAnnouncements";

export function PremiumAdminDetail({ model, history }: { model: ClassroomDetailModel; history: ClassroomHistory }) {
  const item = model.kelas[0];
  const { activeSection, setActiveSection } = model;
  const tabs = [
    { id: "pertemuan", label: "Pertemuan", count: item.presences.length, Panel: PremiumMeetings },
    { id: "mahasiswa", label: "Mahasiswa", count: item.students.length, Panel: PremiumStudents },
    { id: "tugas", label: "Tugas Kelas", count: model.tugas.length, Panel: PremiumAssignments },
    { id: "informasi", label: "Informasi", count: item.class_informations.length, Panel: PremiumAnnouncements },
  ];
  const { Panel } = tabs.find(tab => tab.id === activeSection) ?? tabs[0];
  return (
    <div className="min-w-0 space-y-5 text-text">
      <PremiumOverview item={item} actions={<ClassroomHistoryActions history={history} />} />
      <section className="min-w-0 rounded-xl border border-line bg-white">
        <nav aria-label="Bagian kelas" className="grid grid-cols-2 gap-x-3 border-b border-line px-4 sm:flex sm:gap-7 sm:overflow-x-auto sm:px-5">
          {tabs.map(({ id, label, count }) => (
            <button key={id} onClick={() => setActiveSection(id)} aria-pressed={activeSection === id}
              aria-controls="group-content"
              className={`flex h-10 shrink-0 items-center justify-center gap-1.5 border-b-2 text-sm sm:h-12 sm:gap-2 hover:text-navy800 ${
                activeSection === id ? "border-navy800 font-bold text-navy800" : "border-transparent text-muted-foreground"
              }`}>
              {label}
              {(id === "mahasiswa" || id === "tugas" || activeSection === id) &&
                <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${activeSection === id ? "bg-navy50" : "bg-slate-100"}`}>{count}</span>}
            </button>
          ))}
        </nav>
        <div id="group-content"><Panel item={item} model={model} /></div>
      </section>
      <ClassroomDialogs model={model} />
    </div>
  );
}
