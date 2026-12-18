import { RiCheckLine, RiCloseCircleLine, RiIndeterminateCircleLine, RiTimeLine } from "@remixicon/react";
import type { StudentPresence, StudentAttendanceStatistic } from "@/app/interface/Kelas";

const statuses = {
  attended: { label: "Hadir", color: "#16A34A", badge: "bg-emerald-50 text-emerald-800", icon: RiCheckLine },
  excused: { label: "Izin", color: "#F59E0B", badge: "bg-amber-50 text-amber-800", icon: RiIndeterminateCircleLine },
  absent: { label: "Tidak Hadir", color: "#EF4444", badge: "bg-red-50 text-red-800", icon: RiCloseCircleLine },
  pending: { label: "Belum Presensi", color: "#94A3B8", badge: "bg-slate-100 text-slate-700", icon: RiTimeLine },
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
  const ring = completed > 0
    ? `conic-gradient(${statuses.attended.color} 0 ${attendedEnd}%, ${statuses.excused.color} ${attendedEnd}% ${excusedEnd}%, ${statuses.absent.color} ${excusedEnd}% 100%)`
    : undefined;

  return (
    <section aria-label="Kehadiran">
      <div className="space-y-4 border-b border-line bg-white px-4 py-5 sm:px-6">
        <div className="flex items-center gap-4">
          <div className="grid size-20 shrink-0 place-items-center rounded-full bg-slate-100" style={{ background: ring }}>
            <span className="grid size-16 place-items-center rounded-full bg-white text-lg font-bold tabular-nums text-navy800">
              {percent == null ? "—" : `${percent}%`}
            </span>
          </div>
          <div>
            <h2 className="text-base font-semibold text-ink">Persentase Kehadiran</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {statistic ? (
                <>
                  {completed ? `Hadir di ${attended} dari ${completed} pertemuan.` : "Belum ada kehadiran yang tercatat."}
                  {pending > 0 && ` ${pending} sesi belum berlangsung.`}
                </>
              ) : "Ringkasan kehadiran belum tersedia."}
            </p>
          </div>
        </div>
        {statistic && (
          <ul aria-label="Jumlah per status" className="grid grid-cols-2 gap-x-3 gap-y-2 sm:flex sm:flex-wrap sm:gap-x-6">
            {(Object.keys(statuses) as Array<keyof typeof statuses>).map(key => (
              <li key={key} className="flex items-center gap-1.5 text-xs text-text sm:text-sm">
                <span aria-hidden="true" className="size-2 shrink-0 rounded-full" style={{ backgroundColor: statuses[key].color }} />
                {statuses[key].label} <strong className="font-semibold tabular-nums text-ink">{counts[key]}</strong>
              </li>
            ))}
          </ul>
        )}
      </div>
      {presences.length === 0 ? <p className="py-6 text-center text-sm text-muted-foreground">Belum ada sesi kehadiran.</p> : (
        <ul className="divide-y divide-slate-100">
          {presences.map((presence) => {
            const key = attendanceStatus(presence.attendance_status);
            const { label, badge, icon: StatusIcon } = statuses[key];
            return (
              <li key={presence.id} className="flex items-center gap-3 px-4 py-4 sm:px-6">
                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-semibold text-ink">Pertemuan ke-{presence.week}</h3>
                  <p className="mt-0.5 text-xs text-muted-foreground">{presence.presence_date_formatted}</p>
                </div>
                <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium ${badge}`}>
                  <StatusIcon aria-hidden="true" className="size-3.5" />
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
