import type { DashboardData } from "@/app/interface/DashBoardDosenAsisten";
import type { DashboardProfile, TeachingView } from "@/features/shared/teaching-dashboard";
import type { LecturerCourse, PendingRequests } from "../types";

export function collectCourses(groups: { name: string; courses: LecturerCourse[] }[]): TeachingView["courses"] {
  const unique = new Map<number, { course: LecturerCourse; classes: Set<string> }>();
  for (const group of groups) {
    for (const course of group.courses) {
      if (!unique.has(course.id)) unique.set(course.id, { course, classes: new Set() });
      unique.get(course.id)?.classes.add(group.name);
    }
  }
  return Array.from(unique.values(), ({ course, classes }) => ({
    id: course.id,
    title: course.title,
    description: Array.from(classes).join(" \u00b7 "),
    image_url: course.image,
    href: course.first_article_id
      ? `/kursus/${course.id}/sub-section/${course.first_article_id}`
      : `/kursus/${course.id}`,
  }));
}

export function toLecturerDashboard(
  profile: DashboardProfile,
  data: DashboardData,
  requests: PendingRequests | null,
  courses: TeachingView["courses"],
): TeachingView {
  const waiting = (requests?.data ?? []).map(item => ({
    student_name: item.student?.name, classroom_name: item.presence?.classroom_name,
  }));
  return {
    rolePath: "dosen",
    header: {
      name: profile.name, identityCode: profile.identity_code, image: profile.image,
      initials: profile.name?.trim().split(/\s+/).slice(0, 2).map(word => word[0]).join("").toUpperCase() || "",
    },
    meetings: data.presence_this_week,
    assignments: data.upcoming_assignment ?? [],
    assignmentCount: data.class_information.assignment_waiting_count,
    waiting,
    waitingCount: requests?.meta?.pagination?.total,
    attention: [],
    absences: [],
    courses,
  };
}
