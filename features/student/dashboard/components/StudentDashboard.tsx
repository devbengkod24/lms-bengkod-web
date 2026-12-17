"use client";

import { useDashboard } from "../hooks/useDashboard";
import { StudentDataState } from "@/features/student/dashboard-ui";
import { DashboardAssignments } from "./Assignments";
import { DashboardHero } from "./DashboardHero";
import { DashboardCalendar } from "./DashboardCalendar";
import { LastStudy } from "./LastStudy";
import Informations from "./Informations";
import StudentDashboardEventSlider from "./StudentDashboardEventSlider";

export function StudentDashboard() {
  const { data, state, retry } = useDashboard();

  if (state === "loading") return <StudentDataState state="loading" message="Memuat dashboard…" />;
  if (state === "error") return <StudentDataState state="error" message="Dashboard gagal dimuat. Periksa koneksi dan coba lagi." retry={retry} />;

  const assignments = [
    ...(data?.assignments?.classroom_assignments?.data ?? []),
    ...(data?.assignments?.course_assignments?.data ?? []),
  ].sort((first, second) => {
    const deadline = (value: string | null) => value ? Date.parse(value) : Number.MAX_SAFE_INTEGER;
    return deadline(first.end_time) - deadline(second.end_time);
  });

  return (
    <div className="space-y-5">
      <DashboardHero statistics={data?.statistics} />
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-5">
          <DashboardAssignments assignments={assignments} />
          <LastStudy courses={data?.last_study_courses?.data ?? []} />
        </div>
        <div className="min-w-0 space-y-5">
          <DashboardCalendar assignments={assignments} />
          <Informations informations={data?.informations ?? []} classrooms={data?.classrooms?.data ?? []} />
        </div>
      </div>
      <StudentDashboardEventSlider />
    </div>
  );
}
