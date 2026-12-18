"use client";

import { PremiumClassroomTabs } from "@/features/shared/classroom";
import { useState } from "react";
import { StudentDataState } from "@/features/student/dashboard-ui";
import { useClassroomDetail } from "../hooks/useClassroomDetail";
import { ClassroomOverview } from "./ClassroomOverview";
import StudentClassroomAssignment from "./StudentClassroomAssignment";
import StudentClassroomAttendance from "./StudentClassroomAttendance";
import StudentClassroomAnnouncement from "./StudentClassroomAnnouncement";
import StudentClassroomGradeDetail from "./StudentClassroomGradeDetail";

const sections = ["Tugas", "Kehadiran", "Pengumuman", "Detail Nilai"] as const;
type Section = typeof sections[number];

export function ClassroomDetail({ classroomId, initialAnnouncement }: { classroomId: string; initialAnnouncement?: boolean }) {
  const { classroomData, assignments, previewSubSectionIds, isLoading, error, fetchData } = useClassroomDetail(classroomId);
  const [selected, setSelected] = useState<Section | null>(initialAnnouncement ? "Pengumuman" : null);

  if (isLoading) return <StudentDataState state="loading" message="Memuat detail kelas…" />;
  if (error) return <StudentDataState state="error" message={error} retry={() => { void fetchData(); }} />;

  const available = classroomData.is_free ? sections.slice(2) : sections;
  const active = selected && available.includes(selected) ? selected : available[0];

  return (
    <div className="space-y-4">
      <ClassroomOverview classroom={classroomData} classroomId={classroomId} previewIds={previewSubSectionIds} />
      <section className="min-w-0 overflow-hidden rounded-xl border border-line bg-surface">
        {classroomData.is_free ? (
          <nav aria-label="Bagian detail kelas" className="flex gap-2 overflow-x-auto border-b border-line px-4">
            {available.map((section) => (
              <button key={section} type="button" aria-pressed={active === section} onClick={() => setSelected(section)}
                className={`whitespace-nowrap border-b-2 px-2 py-3 text-sm ${active === section ? "border-navy800 font-semibold text-navy800" : "border-transparent text-muted-foreground hover:text-navy800"}`}>
                {section}
                {section === "Pengumuman" && <span className="ml-2 rounded-md bg-navy50 px-1.5 py-0.5 text-xs text-navy800">{classroomData.class_informations?.length ?? 0}</span>}
              </button>
            ))}
          </nav>
        ) : (
          <PremiumClassroomTabs<Section>
            label="Bagian detail kelas"
            controls="classroom-content"
            active={active}
            onSelect={setSelected}
            tabs={available.map(section => ({
              id: section,
              label: section,
              count: section === "Tugas" ? assignments.length
                : section === "Pengumuman" ? classroomData.class_informations?.length ?? 0 : undefined,
            }))}
          />
        )}
        <div id="classroom-content" className={active === "Kehadiran" ? undefined : "p-4 sm:p-5"}>
          {active === "Tugas" && <StudentClassroomAssignment classroomId={classroomId} assignments={assignments} />}
          {active === "Kehadiran" && <StudentClassroomAttendance presences={classroomData.presences ?? []} statistic={classroomData.statistic ?? null} />}
          {active === "Pengumuman" && <StudentClassroomAnnouncement announcement={classroomData.class_informations ?? []} />}
          {active === "Detail Nilai" && <StudentClassroomGradeDetail classroomId={Number(classroomId)} isFree={classroomData.is_free}
            assignments={assignments} isClassClosed={classroomData.is_history || classroomData.end_class_status === "expired"} pathId={classroomData.path?.id} pathName={classroomData.path?.name} />}
        </div>
      </section>
    </div>
  );
}
