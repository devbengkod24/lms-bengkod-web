"use client";

import type { Ref } from "react";
import type { ClassroomDetailModel } from "../../hooks/useClassroomDetail";
import { teachingCourseHref, teachingSchedule } from "../../utils/teachingOverview";
import { PremiumClassroomOverview } from "./PremiumClassroomOverview";
import { PremiumClassroomTabs } from "./PremiumClassroomTabs";
import { teachingTabs } from "./PremiumClassSections";
import { PremiumStudents } from "./students/PremiumStudents";
import { PremiumAssignments } from "./assignments/PremiumAssignments";
import { PremiumAnnouncements } from "./announcements/PremiumAnnouncements";
import { TeachingMeetings } from "./meetings/TeachingMeetings";
import { PremiumModules } from "./modules/PremiumModules";
import { ClassroomDialogs } from "./ClassroomDialogs";

const panels = {
  mahasiswa: PremiumStudents,
  tugas: PremiumAssignments,
  informasi: PremiumAnnouncements,
  penilaian: PremiumModules,
};

interface Props {
  model: ClassroomDetailModel;
  sectionRef?: Ref<HTMLElement>;
  lecturer?: ClassroomDetailModel["kelas"][number]["lecture"];
}

export function PremiumTeachingDetail({ model, sectionRef, lecturer }: Props) {
  const item = model.kelas[0];
  const tabs = teachingTabs({ model, kelasItem: item });
  const active = tabs.some(tab => tab.id === model.activeSection) ? model.activeSection : "pertemuan";
  const Panel = panels[active as keyof typeof panels];
  const { classroom, lecture, assistants, courses } = item;
  const { schedule, duration } = teachingSchedule(classroom);

  return (
    <div className="min-w-0 space-y-5 text-text">
      <PremiumClassroomOverview
        name={classroom.name}
        description={classroom.description}
        room={classroom.room}
        schedule={schedule}
        duration={duration}
        lecture={lecturer ?? lecture}
        assistants={assistants}
        courses={courses.map(course => ({
          ...course,
          href: teachingCourseHref(course.id, course.first_article_id),
        }))}
        emptyMessage="Kursus untuk kelas ini belum tersedia."
      />
      <section ref={sectionRef} className="min-w-0 rounded-xl border border-line bg-white">
        <PremiumClassroomTabs
          label="Bagian kelas"
          controls="group-content"
          tabs={tabs}
          active={active}
          onSelect={model.setActiveSection}
          scrollOnSelect
        />
        {active === "pertemuan" ? (
          <TeachingMeetings key={classroom.id} model={model} />
        ) : (
          <div id="group-content">{Panel && <Panel model={model} item={item} />}</div>
        )}
      </section>
      <ClassroomDialogs model={model} />
    </div>
  );
}
