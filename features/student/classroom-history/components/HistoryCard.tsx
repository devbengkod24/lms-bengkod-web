import Link from "next/link";
import { RiArrowRightLine, RiBookOpenLine, RiCalendarLine, RiUserLine } from "@remixicon/react";
import type { HistoryClassroom } from "../types/classroomHistory";
import { historySubtitle } from "../utils/history";

const dateFormat = new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeZone: "UTC" });

export function HistoryCard({ classroom }: { classroom: HistoryClassroom }) {
  const { id, name, is_free, period_label, lecture_name, start_class, end_class } = classroom;
  const subtitle = historySubtitle(classroom);
  return (
    <li>
      <Link href={`/dashboard/student/classroom/${id}`}
        className="group flex items-start gap-3 rounded-xl p-4 transition-colors hover:bg-navy50/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-navy700 sm:items-center sm:gap-4 sm:p-5">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-navy50 text-navy800 sm:size-12">
          <RiBookOpenLine aria-hidden="true" className="size-5 sm:size-6" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <h2 className="min-w-0 !text-base font-semibold leading-6 text-ink [overflow-wrap:anywhere]">{name}</h2>
            {typeof is_free === "boolean" && (
              <span className={`rounded-md px-2 py-1 text-xs font-medium ${is_free ? "bg-emerald-50 text-emerald-800" : "bg-navy50 text-navy800"}`}>
                {is_free ? "Gratis" : "Premium"}
              </span>
            )}
          </div>
          {subtitle && <p className="mt-1 !text-sm text-navy800 [overflow-wrap:anywhere]">{subtitle}</p>}
          <div className="mt-1.5 flex flex-wrap gap-x-5 gap-y-1 overflow-hidden text-sm text-muted-foreground [overflow-wrap:anywhere]">
            {period_label && <span className="inline-flex items-center gap-1.5">
              <RiCalendarLine aria-hidden="true" className="size-4 shrink-0" />{period_label}
            </span>}
            {lecture_name && <span className="inline-flex items-center gap-1.5">
              <RiUserLine aria-hidden="true" className="size-4 shrink-0" /><span className="sr-only">Dosen pengampu </span>{lecture_name}
            </span>}
            {end_class && Number.isFinite(Date.parse(end_class)) && (
              <span className="relative">
                {lecture_name?.trim() && (
                  <span aria-hidden="true" className="absolute -left-2.5 top-1/2 h-3.5 w-px -translate-y-1/2 bg-slate-300" />
                )}
                {start_class && Number.isFinite(Date.parse(start_class)) ? (
                  <><time dateTime={start_class}>{dateFormat.format(new Date(start_class))}</time> – </>
                ) : "Berakhir "}
                <time dateTime={end_class}>{dateFormat.format(new Date(end_class))}</time>
              </span>
            )}
          </div>
        </div>
        <span className="inline-flex shrink-0 items-center gap-2 self-center text-sm font-semibold text-navy800 group-hover:text-navy700">
          <span className="sr-only sm:not-sr-only">Lihat Detail</span>
          <RiArrowRightLine aria-hidden="true" className="size-5" />
        </span>
      </Link>
    </li>
  );
}
