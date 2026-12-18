"use client";

import { PremiumClassroomTabs } from "@/features/shared/classroom";
import { isHistoryClassroom } from "@/app/lib/classroomStatus";
import Link from "next/link";
import { RiArrowLeftLine } from "@remixicon/react";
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

  const history = isHistoryClassroom(classroomData);
  const available: readonly Section[] = history
    ? classroomData.is_free ? ["Detail Nilai", "Pengumuman"] : ["Detail Nilai", "Tugas", "Kehadiran", "Pengumuman"]
    : classroomData.is_free ? sections.slice(2) : sections;
  const active = selected && available.includes(selected) ? selected : available[0];

  return (
    <div className="space-y-4">
      {history && (
        <Link href="/dashboard/student/kelas" className="inline-flex items-center gap-2 text-sm font-medium text-navy800 hover:underline">
          <RiArrowLeftLine aria-hidden="true" className="size-4" /> Kembali ke Riwayat Kelas
        </Link>
      )}
      <ClassroomOverview history={history} classroom={classroomData} classroomId={classroomId} previewIds={previewSubSectionIds} />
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
          {active === "Tugas" && <StudentClassroomAssignment readOnly={history} classroomId={classroomId} assignments={assignments} />}
          {active === "Kehadiran" && <StudentClassroomAttendance presences={classroomData.presences ?? []} statistic={classroomData.statistic ?? null} />}
          {active === "Pengumuman" && <StudentClassroomAnnouncement announcement={classroomData.class_informations ?? []} />}
          {active === "Detail Nilai" && <StudentClassroomGradeDetail classroomId={Number(classroomId)} isFree={classroomData.is_free}
            assignments={assignments} isClassClosed={history} pathId={classroomData.path?.id} pathName={classroomData.path?.name} />}
        </div>
      </section>
    </div>
  );
}
