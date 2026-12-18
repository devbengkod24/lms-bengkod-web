"use client";

import { PremiumClassroomTabs, ClassroomDialogs, type ClassroomDetailModel } from "@/features/shared/classroom";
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
        <PremiumClassroomTabs
          label="Bagian kelas"
          controls="group-content"
          active={activeSection}
          onSelect={setActiveSection}
          tabs={tabs.map(({ id, label, count }) => ({
            id, label, count: id === "mahasiswa" || id === "tugas" || activeSection === id ? count : undefined,
          }))}
        />
        <div id="group-content"><Panel item={item} model={model} /></div>
      </section>
      <ClassroomDialogs model={model} />
    </div>
  );
}
