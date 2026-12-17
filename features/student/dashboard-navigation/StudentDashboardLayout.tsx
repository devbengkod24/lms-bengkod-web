"use client";

import { studentTypography } from "@/features/student/dashboard-ui";
import { Suspense, type ReactNode } from "react";
import { ClassroomProvider } from "@/features/student/context/ClassroomContext";
import StudentTour from "@/features/student/components/StudentTour";
import { StudentDashboardShell } from "./StudentDashboardShell";

export function StudentDashboardLayout({ children }: { children: ReactNode }) {
  return (
    <ClassroomProvider>
      <StudentTour />
      <StudentDashboardShell footerVariant="with-links" contentClassName="min-w-0 flex-1 px-[var(--student-dashboard-gutter)] py-6 lg:py-8">
        <Suspense fallback={<p role="status" className="text-center text-sm text-muted-foreground">Memuat halaman…</p>}>
          <div data-student-v3 className={studentTypography + " contents"}>{children}</div>
        </Suspense>
      </StudentDashboardShell>
    </ClassroomProvider>
  );
}
