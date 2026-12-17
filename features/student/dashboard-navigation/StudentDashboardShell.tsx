"use client";

import { DashboardShell } from "@/features/shared/dashboard-navigation";
import type { DashboardShellProps } from "@/features/shared/dashboard-navigation";

import { useRef } from "react";
import { StudentNotificationShortcut } from "./StudentNotificationShortcut";
import styles from "./StudentDashboardShell.module.css";
import { usePathname } from "next/navigation";
import { studentBreadcrumb } from "./student-breadcrumb";
import { useClassroom } from "@/features/student/context/ClassroomContext";

import { RestartTourButton } from "./RestartTourButton";
import { toStudentNavChildren } from "./to-nav-children";

export type StudentDashboardShellProps = Pick<DashboardShellProps, "footerVariant" | "contentClassName" | "children">;

/**
 * Wrapper student untuk `DashboardShell` (shared, V3). Membaca
 * `ClassroomContext` (harus dirender di dalam `ClassroomProvider`, lihat
 * layout student) lalu mengubahnya menjadi `navChildren` submenu "Kelas" dan
 * "Riwayat Kelas" lewat `toStudentNavChildren`. Tombol "Lihat Panduan Lagi"
 * dipasang lewat `sidebarActions` agar tetap di footer sidebar, persis posisi
 * legacy (`student/components/Aside.tsx:347-376`).
 */
export function StudentDashboardShell({
  footerVariant,
  contentClassName,
  children,
}: StudentDashboardShellProps) {
  const shell = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const { classrooms, historyClassrooms, isLoading } = useClassroom();
  const breadcrumbItems = studentBreadcrumb(pathname, classrooms, historyClassrooms);
  const navChildren = toStudentNavChildren(classrooms, historyClassrooms, isLoading);

  return (
    <div className={styles.shell} ref={shell}>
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
      <StudentNotificationShortcut shell={shell} />
    </div>
  );
}
