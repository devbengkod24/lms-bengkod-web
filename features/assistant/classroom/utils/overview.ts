import type { ClassroomData } from "@/app/interface/Kelas";

type Classroom = Pick<ClassroomData["classroom"],
  "day" | "time_start" | "time_end" | "period" | "start_date" | "start_date_formatted">;

export function assistantSchedule(classroom: Partial<Record<keyof Classroom, string | null>>) {
  const time = [classroom.time_start, classroom.time_end].filter(Boolean).join(" – ");
  const start = classroom.start_date_formatted || classroom.start_date;
  return {
    schedule: [classroom.day, time].filter(Boolean).join(", "),
    duration: [classroom.period, start && `Mulai ${start}`].filter(Boolean).join(" · "),
  };
}

export function assistantCourseHref(id: number, articleId?: string | number | null) {
  return articleId ? `/kursus/${id}/sub-section/${articleId}` : `/kursus/${id}`;
}
