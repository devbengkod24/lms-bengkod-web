import Link from "next/link";
import { RiArrowRightSLine, RiMapPinLine } from "@remixicon/react";
import type { Meeting } from "../utils/calendar";

const month = new Intl.DateTimeFormat("id-ID", { month: "short", timeZone: "Asia/Jakarta" });
const date = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export function CalendarMeetings({ rows, selected, now }: { rows: Meeting[]; selected: string | null; now: number }) {
  return (
    <div aria-live="polite" className="mt-4 border-t border-line pt-4">
      <h3 className="!text-sm font-semibold text-ink">
        {selected ? `Pertemuan ${date.format(new Date(selected))}` : "Pertemuan Terdekat"}
      </h3>
      <p className="mt-1 !text-xs text-muted-foreground">
        {rows.length ? "Berdasarkan jadwal mingguan kelas aktif."
          : selected ? "Tidak ada jadwal pada tanggal ini." : "Belum ada jadwal pertemuan."}
      </p>
      <ul className="mt-1 divide-y divide-line">
        {rows.map(({ classroom, date, time, start, end }) => (
          <li key={classroom.id + "-" + date}>
            <Link href={`/dashboard/student/classroom/${classroom.id}`}
              className="-mx-2 flex items-center gap-3 rounded-lg px-2 py-3 hover:bg-navy50 focus-visible:ring-2 focus-visible:ring-navy700">
              {!selected && (
                <span className="flex w-11 shrink-0 flex-col items-center rounded-lg bg-navy50 py-1.5 text-navy800">
                  <span className="text-base font-semibold leading-5">{Number(date.slice(-2))}</span>
                  <span className="text-[11px] font-medium uppercase">{month.format(start)}</span>
                </span>
              )}
              <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                <span className="block text-sm font-semibold text-ink">{classroom.name}</span>
                <time dateTime={new Date(start).toISOString()} className="mt-1 block text-[13px] text-navy800">{time}</time>
                {classroom.room?.trim() && (
                  <span className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                    <RiMapPinLine className="size-3.5 shrink-0" aria-hidden />{classroom.room}
                  </span>
                )}
                {start <= now && now < end && <span className="text-xs font-medium text-emerald-800">Sedang berlangsung</span>}
              </span>
              <RiArrowRightSLine className="size-4 shrink-0 text-navy800" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
