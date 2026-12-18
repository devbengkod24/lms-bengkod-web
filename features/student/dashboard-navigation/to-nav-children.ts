import type { NavChild, NavChildrenState } from "@/features/shared/dashboard-navigation";
import type { SidebarCategoryClassroom } from "@/features/student/context/ClassroomContext";

function toItems(categories: SidebarCategoryClassroom[]): NavChild[] {
  return categories.flatMap((category) =>
    category.classrooms.map((classroom) => ({
      title: classroom.name,
      href: `/dashboard/student/classroom/${classroom.id}`,
    })),
  );
}

export function toStudentNavChildren(
  classrooms: SidebarCategoryClassroom[],
  isLoading: boolean,
): Record<"kelas", NavChildrenState> {
  const status = isLoading ? "loading" : "ready";

  return {
    kelas: { status, items: toItems(classrooms) },
  };
}
