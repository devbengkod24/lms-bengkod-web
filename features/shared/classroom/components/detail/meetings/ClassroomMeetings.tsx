"use client";

import type { ReactNode } from "react";
import type { ClassroomData, Presence } from "@/app/interface/Kelas";
import { meetingRow, todayInJakarta } from "../../../utils/meetings";
import { ClassroomPanelTitle } from "../ClassroomPanelTitle";
import { AttendanceChart } from "./AttendanceChart";
import { MeetingSummary } from "./MeetingSummary";
import { MeetingTable, type ManagementTable } from "./MeetingTable";

interface Props {
  item: ClassroomData;
  renderActions: (meeting: Presence) => ReactNode;
  toolbar?: ReactNode;
  management?: ManagementTable & { toolbar: ReactNode };
}

export function ClassroomMeetings({ item, renderActions, management, toolbar }: Props) {
  const { classroom, presences, students } = item;
  const total = classroom.student_count ?? students.length;
  const today = todayInJakarta();
  const rows = presences.map(meeting => meetingRow(meeting, today, management ? "management" : "schedule"));
  const startDate = management
    ? classroom.start_date_formatted || management.formatDate(classroom.start_date)
    : undefined;
  const table = <MeetingTable rows={rows} total={total} management={management} renderActions={renderActions} />;

  return (
    <div id="pertemuan" className={management ? undefined : "space-y-5"}>
      <div className={management
        ? "grid gap-4 sm:gap-5 border-b border-line p-4 lg:grid-cols-[minmax(0,1.45fr)_minmax(320px,1fr)] sm:p-5"
        : "grid items-stretch gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]"}>
        <AttendanceChart type={management ? "area" : "bar"} rows={rows} total={total} />
        <MeetingSummary classroom={classroom} count={rows.length} total={total} startDate={startDate} />
      </div>
      {management ? (
        <>{management.toolbar}{table}</>
      ) : (
        <section className="min-w-0">
          <ClassroomPanelTitle title="Daftar Pertemuan">
            {toolbar || <>{rows.length} sesi</>}
          </ClassroomPanelTitle>
          {table}
        </section>
      )}
    </div>
  );
}
