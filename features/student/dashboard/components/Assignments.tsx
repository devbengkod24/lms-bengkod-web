import { useState } from "react";
import Link from "next/link";
import { RiArrowRightSLine } from "@remixicon/react";
import { assignmentLink, type Agenda } from "../utils/agenda";
import { ShowAll } from "./ShowAll";

const typeLabel: Record<string, string> = {
  task: "Tugas", uts: "UTS", uas: "UAS", ASSIGNMENT: "Tugas Kursus", QUIZ: "Kuis Kursus", REGULAR: "Konten",
};

export function DashboardAssignments({ agenda }: { agenda: Agenda }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <section className="rounded-xl border border-line bg-surface px-4 sm:px-5">
      <div className="flex min-h-14 flex-wrap items-center justify-between gap-x-2 border-b border-line py-2">
        <h2 className="!text-base font-semibold text-ink">Tugas</h2>
        {agenda.length > 3 && <ShowAll label="tugas" expanded={expanded} toggle={() => setExpanded(!expanded)} count={agenda.length} />}
      </div>
      {!agenda.length && <p className="py-6 !text-sm text-muted-foreground">Belum ada tugas yang perlu dikumpulkan.</p>}
      <ul className="divide-y divide-line py-2 empty:py-0">
        {(expanded ? agenda : agenda.slice(0, 3)).map(({ item, active, label, time, due, days }) => {
          const href = assignmentLink(item);
          const context = item.source === "classroom" ? item.classroom?.name : item.course?.title;
          const tone = !active ? "text-muted-foreground" : days === 0 ? "text-danger" : days <= 3 ? "text-amber-800" : "text-navy800";
          const row = "relative grid grid-cols-[minmax(0,1fr)_1rem] items-center gap-x-3 gap-y-1.5 py-4 sm:grid-cols-[minmax(0,1fr)_auto_1rem]";
          const content = (
            <>
              <span aria-hidden="true" className="absolute left-0 top-1/2 size-2 -translate-y-1/2 rounded-full bg-navy800" />
              <div className="min-w-0 [overflow-wrap:anywhere]">
                <h3 className="!text-sm font-semibold text-ink">{item.title}</h3>
                <p className="mt-1 !text-[13px] text-muted-foreground">{[typeLabel[item.type] ?? item.type, context].filter(Boolean).join(" · ")}</p>
              </div>
              <div className="col-start-1 flex flex-wrap gap-x-2 text-[13px] sm:col-start-2 sm:block sm:text-right">
                <span className={`font-semibold ${tone}`}>{label}</span>
                {time && <time dateTime={item.end_time ?? undefined} className="block text-xs leading-5 text-muted-foreground">
                  {!active && due + ", "}{time}
                </time>}
              </div>
              {href && <RiArrowRightSLine aria-hidden="true" className="col-start-2 row-span-2 row-start-1 size-4 text-navy800 sm:col-start-3 sm:row-span-1" />}
            </>
          );
          return <li key={item.source + item.id}>
            {href ? <Link className={`${row} -mx-2 rounded-lg pl-7 [&>span]:left-2 pr-2 hover:bg-navy50 focus-visible:ring-2 focus-visible:ring-navy700`} href={href}>{content}</Link>
              : <div className={`${row} pl-5`}>{content}</div>}
          </li>;
        })}
      </ul>
    </section>
  );
}
