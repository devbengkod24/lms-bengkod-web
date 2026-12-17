import { useState } from "react";
import { RiArrowLeftSLine, RiArrowRightSLine } from "@remixicon/react";
import { Button } from "@/features/shared/ui";
import type { AssignmentItem } from "./Assignments";

const localDate = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Jakarta" });
const monthLabel = new Intl.DateTimeFormat("id-ID", { month: "long", year: "numeric", timeZone: "UTC" });
const weekdays = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

export function DashboardCalendar({ assignments }: { assignments: AssignmentItem[] }) {
  const today = localDate.format(new Date());
  const [todayYear, todayMonth] = today.split("-").map(Number);
  const [month, setMonth] = useState(() => new Date(Date.UTC(todayYear, todayMonth - 1, 1)));
  const year = month.getUTCFullYear();
  const index = month.getUTCMonth();
  const shortMonth = String(index + 1).padStart(2, "0");
  const start = (month.getUTCDay() + 6) % 7;
  const days = new Date(Date.UTC(year, index + 1, 0)).getUTCDate();
  const deadlines = assignments.flatMap((assignment) => {
    if (!assignment.end_time) return [];
    const end = new Date(assignment.end_time);
    if (!Number.isFinite(end.getTime())) return [];
    const date = localDate.format(end);
    return date.startsWith(`${year}-${shortMonth}-`) ? [{ assignment, date }] : [];
  });
  const markedDays = new Set(deadlines.map(({ date }) => date));
  const changeMonth = (offset: number) => setMonth(new Date(Date.UTC(year, index + offset, 1)));

  return (
    <section className="rounded-xl border border-line bg-surface p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-ink">Kalender Tugas</h2>
        <div className="flex items-center gap-1">
          <Button data-student-action size="sm" variant="outline" className="h-[26px] min-w-[58px] rounded-md border-slate-200 bg-slate-50 px-2 text-[11px] shadow-none" onClick={() => setMonth(new Date(Date.UTC(todayYear, todayMonth - 1, 1)))}>Hari ini</Button>
          <Button size="sm" variant="outline" className="size-[26px] rounded-md border-slate-200 bg-slate-50 p-0 shadow-none" aria-label="Bulan sebelumnya" onClick={() => changeMonth(-1)}><RiArrowLeftSLine /></Button>
          <Button size="sm" variant="outline" className="size-[26px] rounded-md border-slate-200 bg-slate-50 p-0 shadow-none" aria-label="Bulan berikutnya" onClick={() => changeMonth(1)}><RiArrowRightSLine /></Button>
        </div>
      </div>
      <p aria-live="polite" className="mt-3 text-sm font-semibold text-navy800">{monthLabel.format(month)}</p>
      <div className="mt-2 grid grid-cols-7 gap-y-1 text-center text-xs">
        {weekdays.map((day) => <span key={day} className="py-1 text-muted-foreground">{day}</span>)}
        {Array.from({ length: start }, (_, offset) => <span key={`offset-${offset}`} />)}
        {Array.from({ length: days }, (_, offset) => {
          const day = offset + 1;
          const date = `${year}-${shortMonth}-${String(day).padStart(2, "0")}`;
          return (
            <span key={date} aria-current={date === today ? "date" : undefined}
              className={`relative mx-auto w-7 rounded-md py-1 ${date === today ? "bg-navy800 font-semibold text-white" : "text-text"}`}>
              {day}
              {markedDays.has(date) && <span className="absolute inset-x-0 bottom-0.5 mx-auto size-1 rounded-full bg-amber400" />}
            </span>
          );
        })}
      </div>
      <ul className="mt-3 space-y-2 border-t border-line pt-3 text-xs text-muted-foreground">
        {deadlines.map(({ assignment, date }, index) => (
          <li key={`${assignment.source}-${assignment.id}-${index}`} className="flex items-center justify-between gap-2">
            <span>{assignment.title}</span><time dateTime={date} className="shrink-0">{Number(date.slice(-2))} {monthLabel.format(month).split(" ")[0]}</time>
          </li>
        ))}
        {deadlines.length === 0 && <li>Belum ada tenggat tugas bulan ini.</li>}
      </ul>
    </section>
  );
}
