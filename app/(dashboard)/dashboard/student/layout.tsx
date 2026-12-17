import type { ReactNode } from "react";
import { StudentDashboardLayout } from "@/features/student/dashboard-navigation";

export default function Layout({ children }: { children: ReactNode }) {
  return <StudentDashboardLayout>{children}</StudentDashboardLayout>;
}
