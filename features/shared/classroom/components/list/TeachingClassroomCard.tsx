import type { Classroom, TeachingRole } from "../../types";
import { ClassroomListCard } from "./ClassroomListCard";

export function TeachingClassroomCard({ item, role }: { item: Classroom; role: TeachingRole }) {
  const lecturer = role === "lecture";
  const path = lecturer ? "dosen" : "asisten";
  const time = [item.time_start, item.time_end].filter(Boolean).join(" – ");
  const schedule = [item.day_label, time && `${time} WIB`].filter(Boolean).join(", ");
  const info = [item.period_label, item.classroom_category_name, !lecturer && item.lecture_name].filter(Boolean);
  const people = item.quota == null ? item.student_count : `${item.student_count}/${item.quota}`;

  return (
    <ClassroomListCard name={item.name} active={item.is_active}
      href={item.is_active ? `/dashboard/${path}/kelas/${item.id}` : undefined}
      info={info.join(" · ")} schedule={schedule} room={item.room} people={people} />
  );
}
