import { formatPresenceDateLong } from "@/app/lib/formatDate";
import type { AssistantDashboardData, DashboardProfile } from "../types";

export function toAssistantDashboard(
  profile: DashboardProfile,
  data: AssistantDashboardData | null,
  previewIds: Record<number, number>,
) {
  const waiting = data?.presence_report?.waiting_approval ?? [];
  return {
    rolePath: "asisten",
    header: {
      name: data?.profile?.name || profile.name || "Assistant",
      identityCode: data?.profile?.identity_code || profile.identity_code,
      image: data?.profile?.image_url || profile.image,
      initials: profile.name ? profile.name.split(" ").slice(0, 2).map(w => w[0]).join("").toUpperCase() : "AA",
    },
    meetings: (data?.this_week_meetings ?? []).map(meeting => ({
      id: meeting.presence_id,
      classroom: meeting.classroom_name,
      date: meeting.presence_date,
      day: formatPresenceDateLong(meeting.presence_date),
      time: `${meeting.time_start.slice(0, 5)} - ${meeting.time_end.slice(0, 5)}`,
      room: meeting.room,
      // V1 belum mengirim nomor pertemuan dan ID kelas. Pertahankan label dan tautan lama.
      meet: 1,
      classroom_id: 1,
    })).sort((a, b) => a.date.slice(0, 10).localeCompare(b.date.slice(0, 10)) || a.time.localeCompare(b.time)),
    assignments: (data?.upcoming_assignments ?? []).map(task => ({
      id: task.id,
      classroom: task.classroom_name,
      title: task.title,
      deadline: task.deadline,
      classroom_id: task.classroom_id,
      student: task.student,
    })),
    attention: (data?.student_attention ?? []).map(student => ({
      name: student.student_name || "-",
      initials: student.student_name?.split(" ").slice(0, 2).map(w => w[0]).join("").toUpperCase() || "?",
      detail: student.classroom_name,
      count: `${student.alpha_count}×`,
      label: "tidak kumpul",
    })),
    waiting,
    waitingCount: waiting.length,
    absences: (data?.presence_report?.alpha_anomaly ?? []).map(student => ({
      name: student.student_name,
      count: student.alpha_count,
      detail: student.classroom_name,
    })),
    courses: (data?.last_courses ?? []).map(course => {
      const subId = previewIds[course.id] ?? course.first_article_id;
      return {
        id: course.id,
        title: course.course_name,
        image_url: course.image_url,
        description: Array.isArray(course.classroom_name) ? course.classroom_name.join(" · ") : course.classroom_name,
        href: subId ? `/kursus/${course.id}/sub-section/${subId}` : `/kursus/${course.id}`,
      };
    }),
  };
}

export type AssistantView = ReturnType<typeof toAssistantDashboard>;
