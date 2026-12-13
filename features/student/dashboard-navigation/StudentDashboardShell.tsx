"use client";

import { DashboardShell } from "@/features/shared/dashboard-navigation";
import type { BreadcrumbItem, DashboardShellProps } from "@/features/shared/dashboard-navigation";

import { useClassroom } from "@/features/student/context/ClassroomContext";

import { RestartTourButton } from "./RestartTourButton";
import { toStudentNavChildren } from "./to-nav-children";

export interface StudentDashboardShellProps
  extends Pick<DashboardShellProps, "footerVariant" | "contentClassName" | "children"> {
  breadcrumbItems: BreadcrumbItem[];
}

/**
 * Wrapper student untuk `DashboardShell` (shared, V3). Membaca
 * `ClassroomContext` (harus dirender di dalam `ClassroomProvider`, lihat
 * layout student) lalu mengubahnya menjadi `navChildren` submenu "Kelas" dan
 * "Riwayat Kelas" lewat `toStudentNavChildren`. Tombol "Lihat Panduan Lagi"
 * dipasang lewat `sidebarActions` agar tetap di footer sidebar, persis posisi
 * legacy (`student/components/Aside.tsx:347-376`).
 */
export function StudentDashboardShell({
  breadcrumbItems,
  footerVariant,
  contentClassName,
  children,
}: StudentDashboardShellProps) {
  const { classrooms, historyClassrooms, isLoading } = useClassroom();
  const navChildren = toStudentNavChildren(classrooms, historyClassrooms, isLoading);

  return (
    <DashboardShell
      role="student"
      breadcrumbItems={breadcrumbItems}
      navChildren={navChildren}
      footerVariant={footerVariant}
      contentClassName={contentClassName}
      sidebarActions={<RestartTourButton />}
    >
      {children}
    </DashboardShell>
  );
}
