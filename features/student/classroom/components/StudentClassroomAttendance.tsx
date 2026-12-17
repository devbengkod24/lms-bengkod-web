import { RiCheckLine, RiCloseCircleLine, RiIndeterminateCircleLine, RiTimeLine } from "@remixicon/react";
import type { StudentPresence, StudentAttendanceStatistic } from "@/app/interface/Kelas";

const statuses = {
  attended: { label: "Hadir", color: "#16A34A", icon: RiCheckLine },
  excused: { label: "Izin", color: "#F59E0B", icon: RiIndeterminateCircleLine },
  absent: { label: "Tidak Hadir", color: "#EF4444", icon: RiCloseCircleLine },
  pending: { label: "Belum Presensi", color: "#1E3A8A", icon: RiTimeLine },
} as const;

function attendanceStatus(value?: number): keyof typeof statuses {
  switch (Number(value)) {
    case 5: return "attended";
    case 6: return "excused";
    case 7: return "absent";
    default: return "pending";
  }
}

export default function StudentClassroomAttendance({ presences, statistic }: {
  presences: StudentPresence[];
  statistic: StudentAttendanceStatistic | null;
}) {
  const attended = Number(statistic?.attended) || 0;
  const excused = Number(statistic?.absent) || 0;
  const absent = Number(statistic?.unattended) || 0;
  const completed = attended + excused + absent;
  const pending = Math.max(0, (Number(statistic?.totalPresence) || presences.length) - completed);
  const percent = statistic ? Math.min(100, Math.max(0, Number(statistic.attended_percentage) || 0)) : null;
  const attendedEnd = completed > 0 ? (attended / completed) * 100 : 0;
  const excusedEnd = completed > 0 ? Math.min(100, ((attended + excused) / completed) * 100) : 0;
  const counts = { attended, excused, absent, pending };
  const ring = completed > 0 ? "conic-gradient(#16A34A 0 " + attendedEnd + "%, #F59E0B " + attendedEnd + "% " + excusedEnd + "%, #EF4444 " + excusedEnd + "% 100%)" : undefined;

  return (
    <section aria-label="Kehadiran">
      <div className="flex flex-wrap items-center gap-3 border-b border-line bg-canvas/70 px-4 py-3 sm:px-6">
        <div className="grid size-14 shrink-0 place-items-center rounded-full bg-line" style={{ background: ring }}>
          <span className="grid size-10 place-items-center rounded-full bg-surface text-sm font-bold text-ink">{percent == null ? "—" : String(percent) + "%"}</span>
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-semibold text-ink">Persentase Kehadiran</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">{statistic ? attended + " dari " + completed + " pertemuan tercatat hadir" + (pending ? ", " + pending + " sesi belum berlangsung" : "") : "Ringkasan kehadiran belum tersedia."}</p>
        </div>
        {statistic && <ul className="flex w-full flex-wrap gap-1.5 lg:w-auto">
          {(Object.keys(statuses) as Array<keyof typeof statuses>).map((key) => (
            <li key={key} className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 py-1 text-xs text-text">
              <span aria-hidden="true" className="size-1.5 rounded-full" style={{ backgroundColor: statuses[key].color }} />
              {statuses[key].label} <strong className="font-semibold text-ink">{counts[key]}</strong>
            </li>
          ))}
        </ul>}
      </div>
      {presences.length === 0 ? <p className="py-6 text-center text-sm text-muted-foreground">Belum ada sesi kehadiran.</p> : (
        <ul className="divide-y divide-line/60">
          {presences.map((presence) => {
            const key = attendanceStatus(presence.attendance_status);
            const { label, icon: StatusIcon } = statuses[key];
            return (
              <li key={presence.id} className="flex items-center gap-3 px-4 py-3 sm:px-6">
                <span className={"grid size-8 shrink-0 place-items-center rounded-lg border text-xs font-semibold " + (key === "pending" ? "border-line bg-canvas text-muted-foreground" : "border-navy100 bg-navy50 text-navy800")}>{String(presence.week).padStart(2, "0")}</span>
                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-semibold text-ink">Pertemuan ke-{presence.week}</h3>
                  <p className="mt-0.5 text-xs text-muted-foreground">{presence.presence_date_formatted}</p>
                </div>
                <span className={"inline-flex shrink-0 items-center gap-1.5 text-xs " + (key === "attended" ? "font-semibold text-ink" : "text-muted-foreground")}>
                  <StatusIcon aria-hidden="true" className={"size-3.5 " + (key === "attended" ? "text-navy800" : "")} />
                  {key === "excused" && /^sakit$/i.test(presence.attendance_status_label ?? "") ? "Sakit" : label}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
