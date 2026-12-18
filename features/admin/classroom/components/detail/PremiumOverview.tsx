"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { RiEditLine } from "@remixicon/react";
import type { ClassroomData } from "@/app/interface/Kelas";
import { PremiumClassroomOverview } from "@/features/shared/classroom";
import type { PremiumClass } from "../../types/detail";
import { displayDate } from "../../utils/detail";
import { secondary } from "./DetailControls";

export function PremiumOverview({ item, actions }: { item: ClassroomData; actions: ReactNode }) {
  const data = item.classroom as PremiumClass;
  const period = data.period_label || (typeof data.period === "string" ? data.period :
    [data.period?.year, data.period?.semester].filter(Boolean).join(" "));
  const times = [data.time_start, data.time_end].filter(Boolean).join("–");
  const dates = data.start_class || data.end_class
    ? [displayDate(data.start_class), displayDate(data.end_class)].join(" – ") : period;
  return (
    <PremiumClassroomOverview
      name={data.name}
      description={data.description}
      room={data.room}
      schedule={[data.day_label || data.day, times].filter(Boolean).join(", ")}
      duration={dates}
      lecture={item.lecture}
      assistants={item.assistants}
      courses={item.courses.map(course => ({
        ...course,
        href: course.first_article_id ? `/kursus/${course.id}/sub-section/${course.first_article_id}` : `/kursus/${course.id}`,
      }))}
      actions={
        <>
          <Link className={secondary} href={`${data.id}/edit/premium`}><RiEditLine size={18} /> Edit Kelas</Link>
          {actions}
        </>
      }
    />
  );
}
