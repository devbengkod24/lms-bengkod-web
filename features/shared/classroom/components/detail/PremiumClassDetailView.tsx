"use client";

import type { ClassroomDetailModel } from "../../hooks/useClassroomDetail";
import ClassHeader from "./ClassHeader";
import PengajarCard from "./PengajarCard";
import CourseCard from "./CourseCard";
import SectionTabs from "./SectionTabs";
import { ClassroomDialogs } from "./ClassroomDialogs";
import { PremiumClassSections, teachingTabs } from "./PremiumClassSections";

interface Props {
  model: ClassroomDetailModel;
  kelasItem: ClassroomDetailModel["kelas"][number];
}

export default function PremiumClassDetailView({ model, kelasItem }: Props) {
  const { role_user, activeSection, setActiveSection } = model;
  return (
    <div>
      <ClassHeader
        kelasItem={kelasItem}
        today={""}
        role_user={role_user}
        onDownloadRecap={function (
          today: string,
          id: number,
          name: string,
        ): Promise<void> {
          throw new Error("Function not implemented.");
        }}
      />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
        <PengajarCard
          lecture={kelasItem.lecture}
          assistants={kelasItem.assistants}
        />
        <CourseCard courses={kelasItem.courses} />
      </div>

      <div className="p-4 lg:p-6 gap-x-4 gap-y-6 mt-2 border rounded-[8px] flex flex-col gap-2">
        <SectionTabs
          sections={teachingTabs({ model, kelasItem })}
          activeSection={activeSection}
          onSectionChange={setActiveSection}
        />

        <PremiumClassSections model={model} kelasItem={kelasItem} />
      </div>
      <ClassroomDialogs model={model} />
    </div>
  );
}
