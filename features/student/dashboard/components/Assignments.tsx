import { useState } from "react";
import Link from "next/link";
import { RiArrowRightSLine, RiFileList3Line } from "@remixicon/react";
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
      <ul className="divide-y divide-line">
        {(expanded ? agenda : agenda.slice(0, 3)).map(({ item, active, label, time, due, days }) => {
          const href = assignmentLink(item);
          const context = item.source === "classroom" ? item.classroom?.name : item.course?.title;
          const tone = !active ? "text-muted-foreground" : days === 0 ? "text-danger" : days <= 3 ? "text-amber-800" : "text-navy800";
          const row = "grid grid-cols-[auto_minmax(0,1fr)_1rem] items-center gap-x-3 gap-y-1.5 py-4 sm:grid-cols-[auto_minmax(0,1fr)_auto_1rem]";
          const content = (
            <>
              <RiFileList3Line className="size-9 self-start rounded-lg bg-navy50 p-2 text-navy800" aria-hidden="true" />
              <div className="min-w-0 [overflow-wrap:anywhere]">
                <h3 className="!text-sm font-semibold text-ink">{item.title}</h3>
                <p className="mt-1 !text-[13px] text-muted-foreground">{[typeLabel[item.type] ?? item.type, context].filter(Boolean).join(" · ")}</p>
              </div>
              <div className="col-start-2 flex flex-wrap gap-x-2 text-[13px] sm:col-start-3 sm:block sm:text-right">
                <span className={`font-semibold ${tone}`}>{label}</span>
                {time && <time dateTime={item.end_time ?? undefined} className="block text-xs leading-5 text-muted-foreground">
                  {!active && due + ", "}{time}
                </time>}
              </div>
              {href && <RiArrowRightSLine aria-hidden="true" className="col-start-3 row-span-2 row-start-1 size-4 text-navy800 sm:col-start-4 sm:row-span-1" />}
            </>
          );
          return <li key={item.source + item.id}>
            {href ? <Link className={`${row} -mx-2 rounded-lg px-2 hover:bg-navy50 focus-visible:ring-2 focus-visible:ring-navy700`} href={href}>{content}</Link>
              : <div className={row}>{content}</div>}
          </li>;
        })}
      </ul>
    </section>
  );
}
