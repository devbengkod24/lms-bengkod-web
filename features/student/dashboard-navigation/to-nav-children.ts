import type { NavChild, NavChildrenState } from "@/features/shared/dashboard-navigation/types/nav";
import type { SidebarCategoryClassroom } from "@/features/student/context/ClassroomContext";

function toItems(categories: SidebarCategoryClassroom[]): NavChild[] {
  return categories.flatMap((category) =>
    category.classrooms.map((classroom) => ({
      title: classroom.name,
      href: `/dashboard/student/classroom/${classroom.id}`,
    })),
  );
}

/**
 * Mengubah state kategori kelas (dari ClassroomContext) menjadi NavChildrenState
 * untuk dua submenu dynamicChildren student: "kelas" dan "riwayat-kelas".
 * Keduanya memakai flag loading yang sama karena berasal dari satu fetch context.
 */
export function toStudentNavChildren(
  classrooms: SidebarCategoryClassroom[],
  history: SidebarCategoryClassroom[],
  isLoading: boolean,
): Record<"kelas" | "riwayat-kelas", NavChildrenState> {
  const status = isLoading ? "loading" : "ready";

  return {
    kelas: { status, items: toItems(classrooms) },
    "riwayat-kelas": { status, items: toItems(history) },
  };
}
