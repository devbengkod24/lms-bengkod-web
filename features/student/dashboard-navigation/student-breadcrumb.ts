import type { BreadcrumbItem } from "@/features/shared/dashboard-navigation";
import type { SidebarCategoryClassroom } from "@/features/student/context/ClassroomContext";

const root = "/dashboard/student";
const labels: Record<string, string> = {
  assignment: "Tugas",
  enroll: "Pendaftaran Kelas",
  kelas: "Riwayat Kelas",
  "learning-path": "Learning Path",
  notification: "Notifikasi",
  profile: "Profil",
  sertifikat: "Sertifikat",
};

function classIn(categories: SidebarCategoryClassroom[], id: string | undefined) {
  return categories.flatMap(({ classrooms }) => classrooms).find(item => String(item.id) === id);
}

export function studentClassroomNavigationPath(pathname: string, history: SidebarCategoryClassroom[]) {
  const [section, id] = pathname.slice(root.length).split("/").filter(Boolean);
  return section === "classroom" && classIn(history, id) ? `${root}/kelas` : pathname;
}

export function studentBreadcrumb(pathname: string, classrooms: SidebarCategoryClassroom[], history: SidebarCategoryClassroom[]): BreadcrumbItem[] {
  const [section, id, child] = pathname.slice(root.length).split("/").filter(Boolean);
  const crumbs: BreadcrumbItem[] = [{ text: "Menu belajar", href: root }];
  if (!section) return [...crumbs, { text: "Dashboard" }];
  if (section === "classroom") {
    const archived = classIn(history, id);
    const current = classIn(classrooms, id);
    crumbs.push(archived ? { text: "Riwayat Kelas", href: `${root}/kelas` } : { text: "Kelas", href: id ? `${root}/classroom` : undefined });
    if (id) crumbs.push({ text: archived?.name ?? current?.name ?? "Detail Kelas", href: child ? `${root}/classroom/${id}` : undefined });
    if (child) crumbs.push({ text: labels[child] ?? "Detail" });
    return crumbs;
  }
  crumbs.push({ text: labels[section] ?? "Dashboard", href: id ? `${root}/${section}` : undefined });
  if (id) crumbs.push({ text: section === "enroll" ? "Pilih Kelas" : "Detail" });
  return crumbs;
}
