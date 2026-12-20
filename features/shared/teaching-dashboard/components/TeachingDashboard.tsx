"use client";

import { DashboardHeader } from "./DashboardHeader";
import { WeeklyMeetings } from "./WeeklyMeetings";
import { UpcomingAssignments } from "./UpcomingAssignments";
import { StudentAttention } from "./StudentAttention";
import { AttendanceReport } from "./AttendanceReport";
import { AvailableCourses } from "./AvailableCourses";
import type { TeachingDashboardProps } from "../types";

export function TeachingDashboard({
  loading, rolePath, header, meetings, assignments, attention, waiting, waitingCount, absences, courses,
}: TeachingDashboardProps) {
  return (
    <div className="flex flex-col gap-6 pb-8">
      <DashboardHeader loading={loading} header={header} />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <WeeklyMeetings loading={loading} rolePath={rolePath} meetings={meetings} />
        <UpcomingAssignments loading={loading} rolePath={rolePath} assignments={assignments} />
      </div>
      <div>
        <div className="flex items-baseline justify-between mb-3">
          <div>
            <p className="text-[15px] font-semibold text-gray-900">Laporan Perhatian Mahasiswa</p>
            <p className="text-[12px] text-gray-400 mt-0.5">Mahasiswa yang perlu tindak lanjut dari asisten</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <StudentAttention loading={loading} attention={attention} />
          <AttendanceReport loading={loading} rolePath={rolePath} waiting={waiting} waitingCount={waitingCount} absences={absences} />
        </div>
      </div>
      <AvailableCourses loading={loading} courses={courses} />
    </div>
  );
}
