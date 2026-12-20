import Link from "next/link";
import { useState } from "react";
import { RiArrowRightSLine, RiCalendarCheckLine, RiFileList3Line, RiMapPinLine, RiTimeLine } from "@remixicon/react";
import { formatDateTime, formatTimeRange } from "@/app/lib/formatDate";
import { useDashboardPage } from "../hooks/useDashboardPage";
import type { TeachingView } from "../types";
import { PageControls } from "./PageControls";

const panel = "flex min-w-0 flex-col overflow-hidden rounded-xl border border-line bg-surface";
const title = "border-b border-line px-5 py-4";
const row = "group flex items-center gap-3 px-5 py-4 transition-colors hover:bg-navy50/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-navy700";
const arrow = "size-5 shrink-0 text-muted-foreground group-hover:text-navy800";
const empty = "flex min-h-20 flex-1 items-center justify-center gap-2 px-5 py-4 text-center text-sm text-muted-foreground";

const meetingLimit = 3;

function AgendaDate({ meeting }: { meeting: TeachingView["meetings"][number] }) {
  // Lecture V1 provides a weekday and meeting number, without a calendar date.
  const date = meeting.date?.match(/^\d{4}-\d{2}-(\d{2})/);
  const day = meeting.day?.split(",")[0];
  if (!date) {
    return (
      <span className="grid min-h-14 w-16 shrink-0 place-items-center rounded-lg bg-navy50 text-[13px] font-semibold text-navy800">
        {day || "-"}
      </span>
    );
  }
  return (
    <time dateTime={meeting.date} title={meeting.day} aria-label={meeting.day}
      className="flex w-14 shrink-0 flex-col items-center gap-0.5 rounded-lg bg-navy50 py-2 text-navy800">
      <span className="text-xs font-medium">{day?.slice(0, 3)}</span>
      <span className="text-base font-semibold leading-5">{Number(date[1])}</span>
    </time>
  );
}

export function Meetings({ meetings, rolePath }: Pick<TeachingView, "meetings" | "rolePath">) {
  const [expanded, setExpanded] = useState(false);
  const rows = expanded ? meetings : meetings.slice(0, meetingLimit);
  return (
    <section className={panel}>
      <div className={`${title} flex flex-wrap items-center justify-between gap-2`}>
        <h2 className="!text-base font-semibold text-ink">{rolePath === "dosen" ? "Pertemuan Minggu Ini" : "Pertemuan Terdekat"}</h2>
        {meetings.length > meetingLimit && (
          <button
            type="button"
            aria-expanded={expanded}
            aria-controls="teaching-meetings"
            onClick={() => setExpanded(value => !value)}
            className="rounded text-[13px] font-semibold text-navy800 hover:underline focus-visible:ring-2"
          >
            {expanded ? "Tampilkan Lebih Sedikit" : "Lihat Semua"}
          </button>
        )}
      </div>
      {rows.length ? (
        <ul id="teaching-meetings" className="flex-1 divide-y divide-line">
          {rows.map(meeting => {
            // The session page fetches by presence ID. Assistant V1 omits the classroom ID.
            const classroom = meeting.classroom_id ?? "pertemuan";
            return (
              <li key={meeting.id}>
                <Link className={row} href={`/dashboard/${rolePath}/kelas/${classroom}/${meeting.id}`}>
                  <AgendaDate meeting={meeting} />
                  <div className="min-w-0 flex-1">
                    <h3 className="break-words !text-sm font-semibold text-ink">{meeting.classroom}</h3>
                    <p className="mt-1 flex flex-wrap gap-x-3 gap-y-1 !text-[13px] leading-5 text-muted-foreground">
                      {meeting.meet && <span>{meeting.meet}</span>}
                      {meeting.time && <span className="inline-flex items-center gap-1">
                        <RiTimeLine aria-hidden="true" className="size-4" />{formatTimeRange(meeting.time)} WIB
                      </span>}
                      {meeting.room && <span className="inline-flex items-center gap-1">
                        <RiMapPinLine aria-hidden="true" className="size-4" />{meeting.room}
                      </span>}
                    </p>
                  </div>
                  <RiArrowRightSLine aria-hidden="true" className={arrow} />
                </Link>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className={empty}>
          <RiCalendarCheckLine aria-hidden="true" className="size-5 shrink-0 text-navy800" />
          Tidak ada pertemuan minggu ini.
        </div>
      )}
    </section>
  );
}

export function Assignments({ assignments, rolePath }: Pick<TeachingView, "assignments" | "rolePath">) {
  const { rows, pagination } = useDashboardPage(assignments, 4);
  return (
    <section className={panel}>
      <h2 className={`${title} !text-base font-semibold text-ink`}>Tugas Terdekat</h2>
      {rows.length ? (
        <ul className="flex-1 divide-y divide-line">
          {rows.map(task => {
            const submitted = task.student.total_submitted ?? 0;
            const total = task.student.student_need_to_submit ?? 0;
            const percent = total > 0 ? (submitted / total) * 100 : 0;
            const done = percent === 100;
            return (
              <li key={task.id}>
                <Link className={row} href={{
                  pathname: `/dashboard/${rolePath}/kelas/${task.classroom_id}/penilaian`,
                  query: { idClassroom: task.classroom_id, idAssignment: task.id, deadlineTask: task.deadline },
                }}>
                  <div className="min-w-0 flex-1 space-y-2.5">
                    <div className="break-words">
                      <h3 className="!text-sm font-semibold text-ink">{task.title}</h3>
                      <p className="mt-0.5 !text-[13px] text-muted-foreground">{task.classroom}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <div aria-hidden="true" className="h-1.5 min-w-16 flex-1 overflow-hidden rounded-full bg-line">
                        <div className={`h-full rounded-full ${done ? "bg-success" : "bg-navy800"}`} style={{ width: `${percent}%` }} />
                      </div>
                      <span className={`text-xs font-medium tabular-nums ${done ? "text-success" : "text-navy800"}`}>
                        {submitted}/{total} terkumpul
                      </span>
                    </div>
                    <p className="flex items-start gap-1.5 !text-xs leading-5 text-muted-foreground">
                      <RiTimeLine aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                      <time dateTime={task.deadline}>Tenggat {formatDateTime(task.deadline)}</time>
                    </p>
                  </div>
                  <RiArrowRightSLine aria-hidden="true" className={arrow} />
                </Link>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className={empty}>
          <RiFileList3Line aria-hidden="true" className="size-5 shrink-0 text-navy800" />
          Belum ada tugas dengan tenggat terdekat.
        </div>
      )}
      <PageControls label="Halaman tugas" {...pagination} />
    </section>
  );
}
