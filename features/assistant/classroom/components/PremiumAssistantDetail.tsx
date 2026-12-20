"use client";

import { useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import {
  ClassroomDialogs,
  PremiumClassroomOverview,
  PremiumClassroomTabs,
  PremiumAnnouncements,
  PremiumAssignments,
  PremiumModules,
  PremiumStudents,
  teachingTabs,
  type ClassroomDetailModel,
} from "@/features/shared/classroom";
import { assistantCourseHref, assistantSchedule } from "../utils/overview";
import { AssistantMeetings } from "./AssistantMeetings";

const panels = {
  mahasiswa: PremiumStudents,
  tugas: PremiumAssignments,
  informasi: PremiumAnnouncements,
  penilaian: PremiumModules,
};

export function PremiumAssistantDetail({ model }: { model: ClassroomDetailModel }) {
  const item = model.kelas[0];
  const section = useRef<HTMLElement>(null);
  const params = useSearchParams();
  const moduleType = params.get("penilaian");
  const showTasks = params.get("tab") === "tugas";
  const { setActiveSection } = model;
  useEffect(() => {
    if (!showTasks && moduleType !== "QUIZ" && moduleType !== "ASSIGNMENT") return;
    setActiveSection(showTasks ? "tugas" : "penilaian");
    section.current?.scrollIntoView({ block: "start" });
  }, [showTasks, moduleType, setActiveSection]);
  const Panel = panels[model.activeSection as keyof typeof panels];
  const { classroom, lecture, assistants, courses } = item;
  const { schedule, duration } = assistantSchedule(classroom);

  return (
    <div className="min-w-0 space-y-5 text-text">
      <PremiumClassroomOverview
        name={classroom.name}
        description={classroom.description}
        room={classroom.room}
        schedule={schedule}
        duration={duration}
        lecture={lecture}
        assistants={assistants}
        courses={courses.map(course => ({
          ...course,
          href: assistantCourseHref(course.id, course.first_article_id),
        }))}
        emptyMessage="Kursus untuk kelas ini belum tersedia."
      />
      <section ref={section} className="min-w-0 rounded-xl border border-line bg-white">
        <PremiumClassroomTabs
          label="Bagian kelas"
          controls="group-content"
          tabs={teachingTabs({ model, kelasItem: item })}
          active={model.activeSection}
          onSelect={model.setActiveSection}
          scrollOnSelect
        />
        {model.activeSection === "pertemuan" ? (
          <AssistantMeetings key={classroom.id} model={model} />
        ) : (
          <div id="group-content">{Panel && <Panel model={model} item={item} />}</div>
        )}
      </section>
      <ClassroomDialogs model={model} />
    </div>
  );
}
