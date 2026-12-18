"use client";

import { useDashboard } from "../hooks/useDashboard";
import { StudentDataState } from "@/features/student/dashboard-ui";
import { ActiveClassrooms } from "./ActiveClassrooms";
import { DashboardAssignments } from "./Assignments";
import { DashboardHero } from "./DashboardHero";
import { DashboardCalendar } from "./DashboardCalendar";
import { LastStudy } from "./LastStudy";
import Informations from "./Informations";
import { buildAgenda } from "../utils/agenda";

export function StudentDashboard() {
  const { data, state, retry, items, incomplete, classroomsFailed, now } = useDashboard();

  if (state === "loading") return <StudentDataState state="loading" message="Memuat dashboard…" />;
  if (state === "error") return <StudentDataState state="error" message="Dashboard gagal dimuat. Periksa koneksi dan coba lagi." retry={retry} />;

  const agenda = buildAgenda(items, now);
  const showAgenda = !incomplete || agenda.length > 0;
  return (
    <div className="space-y-5">
      <DashboardHero statistics={data?.statistics} />
      {incomplete && (
        <div role="alert" className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900">
          Data tugas belum lengkap. <button type="button" className="font-semibold underline" onClick={retry}>Coba lagi</button>
        </div>
      )}
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.9fr)_minmax(310px,1fr)]">
        <div className="min-w-0 space-y-5">
          <LastStudy courses={data?.last_study_courses?.data ?? []} />
          {showAgenda && <DashboardAssignments agenda={agenda} />}
          <ActiveClassrooms page={data?.classrooms} failed={classroomsFailed} retry={retry} />
        </div>
        <div className="min-w-0 space-y-5">
          <DashboardCalendar now={now} />
          <Informations informations={data?.informations ?? []} classrooms={data?.classrooms?.data ?? []} />
        </div>
      </div>
    </div>
  );
}
