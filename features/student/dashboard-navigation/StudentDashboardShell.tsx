"use client";

import { DashboardShell } from "@/features/shared/dashboard-navigation";
import type { DashboardShellProps } from "@/features/shared/dashboard-navigation";

import { useRef } from "react";
import { StudentNotificationShortcut } from "./StudentNotificationShortcut";
import { usePathname } from "next/navigation";
import { studentBreadcrumb, studentClassroomNavigationPath } from "./student-breadcrumb";
import { useClassroom } from "@/features/student/context/ClassroomContext";

import { RestartTourButton } from "./RestartTourButton";

export type StudentDashboardShellProps = Pick<DashboardShellProps, "footerVariant" | "contentClassName" | "children">;

/**
 * Wrapper student untuk `DashboardShell` (shared, V3). Membaca
 * `ClassroomContext` (harus dirender di dalam `ClassroomProvider`, lihat
 * layout student) untuk breadcrumb dan posisi menu kelas. Tombol "Lihat Panduan Lagi"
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
  const { classrooms, historyClassrooms } = useClassroom();
  const breadcrumbItems = studentBreadcrumb(pathname, classrooms, historyClassrooms);
  const activePathname = studentClassroomNavigationPath(pathname, historyClassrooms);

  return (
    <div ref={shell}>
      <DashboardShell
        role="student"
        breadcrumbItems={breadcrumbItems}
        activePathname={activePathname}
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
