import { useState } from "react";
import { RiArrowLeftSLine, RiArrowRightSLine } from "@remixicon/react";
import { useClassroom } from "../../context/ClassroomContext";
import { localDay } from "../utils/agenda";
import { calendarMeetings, calendarMonth } from "../utils/calendar";
import { CalendarMeetings } from "./CalendarMeetings";

const monthLabel = new Intl.DateTimeFormat("id-ID", { month: "long", year: "numeric", timeZone: "UTC" });
const weekdays = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];
const markers = [
  { color: "bg-navy800", label: "Hari ini" },
  { color: "bg-amber-500", label: "Jadwal kelas" },
];

export function DashboardCalendar({ now }: { now: number }) {
  const { classrooms, isLoading, loadFailed, refresh } = useClassroom();
  const today = localDay(now);
  const [view, setView] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const { prefix, first, days, startColumn } = calendarMonth(view ?? today);
  const label = monthLabel.format(first);
  const { byDay, nearest } = calendarMeetings(classrooms.flatMap(group => group.classrooms), prefix, now);

  if (isLoading || loadFailed) {
    return (
      <section className="rounded-xl border border-line bg-surface p-4">
        <h2 className="!text-base font-semibold text-ink">Kalender Pertemuan</h2>
        {isLoading ? <p role="status" className="mt-3 !text-sm text-muted-foreground">Memuat jadwal…</p> : (
          <div role="alert" className="mt-3 text-sm text-text">
            Jadwal gagal dimuat. <button type="button" onClick={refresh} className="font-semibold text-navy800 underline">Coba lagi</button>
          </div>
        )}
      </section>
    );
  }

  function changeMonth(offset: number) {
    setView(calendarMonth(prefix, offset).prefix);
    setSelected(null);
  }

  return (
    <section className="rounded-xl border border-line bg-surface px-4 pb-4">
      <div className="flex min-h-14 items-center justify-between border-b border-line">
        <h2 className="!text-base font-semibold text-ink">Kalender Pertemuan</h2>
        <button type="button" onClick={() => { setView(null); setSelected(null); }}
          className="h-9 rounded-lg px-2 text-[13px] font-semibold text-navy800 hover:bg-navy50 focus-visible:ring-2 focus-visible:ring-navy700">
          Hari Ini
        </button>
      </div>
      <div className="my-2 flex items-center justify-between">
        <span className="text-sm font-semibold text-ink" aria-live="polite">{label}</span>
        <div className="flex gap-1">
          {[-1, 1].map(offset => (
            <button key={offset} type="button" className="grid size-9 place-items-center rounded-lg text-navy800 hover:bg-navy50"
              onClick={() => changeMonth(offset)} aria-label={offset < 0 ? "Bulan sebelumnya" : "Bulan berikutnya"}>
              {offset < 0 ? <RiArrowLeftSLine className="size-5" /> : <RiArrowRightSLine className="size-5" />}
            </button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-7 gap-y-1 text-center text-[13px]">
        {weekdays.map(day => <span key={day} className="pb-1 text-xs font-medium text-muted-foreground">{day}</span>)}
        {Array.from({ length: days }, (_, offset) => {
          const day = offset + 1;
          const key = prefix + "-" + String(day).padStart(2, "0");
          const rows = byDay.get(key) ?? [];
          const marker = rows.length > 0;
          const hint = marker ? `${rows.length} pertemuan` : "Tidak ada pertemuan";
          const style = key === today ? "bg-navy800 font-semibold text-white" : key === selected
            ? "bg-navy50 font-semibold text-navy800" : "text-text hover:bg-navy50";
          return (
            <button key={key} type="button" onClick={() => { setView(prefix); setSelected(key === selected ? null : key); }}
              style={offset === 0 ? { gridColumnStart: startColumn } : undefined}
              aria-current={key === today ? "date" : undefined} aria-pressed={key === selected}
              aria-label={`${day} ${label}, ${hint}`}
              className={`group relative mx-auto h-9 w-full max-w-10 rounded-lg focus-visible:outline-navy700 ${style} ${key === selected ? "ring-2 ring-navy700 ring-offset-1" : ""}`}>
              {day}
              {marker && <span className={`absolute inset-x-0 bottom-0.5 mx-auto size-1.5 rounded-full bg-amber-500`} />}
              {marker && (
                <span aria-hidden className={`pointer-events-none absolute bottom-full z-10 mb-1 hidden whitespace-nowrap rounded-md bg-navy800 px-2 py-1 text-xs font-medium text-white group-hover:block group-focus-visible:block ${(startColumn + offset) % 7 === 1 ? "left-0" : (startColumn + offset) % 7 === 0 ? "right-0" : "left-1/2 -translate-x-1/2"}`}>
                  {hint}
                </span>
              )}
            </button>
          );
        })}
      </div>
      <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
        {markers.map(({ color, label }) => (
          <span key={label} className="inline-flex items-center gap-1.5">
            <span className={`size-2 rounded-full ${color}`} />{label}
          </span>
        ))}
      </div>
      <CalendarMeetings now={now} selected={selected} rows={selected ? byDay.get(selected) ?? [] : nearest} />
    </section>
  );
}
