import Link from "next/link";
import { RiArrowRightLine, RiCalendarLine, RiGroupLine, RiMapPinLine } from "@remixicon/react";
import type { Classroom, TeachingRole } from "../../types";
import { primary } from "../detail/DetailControls";

export function TeachingClassroomCard({ item, role }: { item: Classroom; role: TeachingRole }) {
  const lecturer = role === "lecture";
  const path = lecturer ? "dosen" : "asisten";
  const time = [item.time_start, item.time_end].filter(Boolean).join(" – ");
  const schedule = [item.day_label, time && `${time} WIB`].filter(Boolean).join(", ");
  const info = [item.period_label, item.classroom_category_name, !lecturer && item.lecture_name].filter(Boolean);
  const people = item.quota == null ? item.student_count : `${item.student_count}/${item.quota}`;

  return (
    <li className="flex flex-col gap-4 px-4 py-5 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <h2 className="!text-base font-semibold !leading-snug text-ink [overflow-wrap:anywhere]">{item.name}</h2>
          <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${item.is_active
            ? "bg-emerald-50 text-emerald-800" : "bg-slate-100 text-slate-600"}`}>
            {item.is_active ? "Aktif" : "Nonaktif"}
          </span>
        </div>
        {info.length > 0 && <p className="mt-1 !text-[13px] text-muted-foreground">{info.join(" · ")}</p>}
        <div className="mt-3 flex flex-wrap gap-y-2 text-[13px] font-medium text-slate-600 sm:divide-x sm:divide-line [&>span]:inline-flex [&>span]:items-center [&>span]:gap-2 [&>span]:pr-4 sm:[&>span:not(:first-child)]:pl-4 [&_svg]:shrink-0 [&_svg]:text-navy700">
          {schedule && <span><RiCalendarLine aria-hidden size={16} />{schedule}</span>}
          {item.room && <span><RiMapPinLine aria-hidden size={16} />{item.room}</span>}
          <span><RiGroupLine aria-hidden size={16} />{people} mahasiswa</span>
        </div>
      </div>
      {item.is_active ? (
        <Link href={`/dashboard/${path}/kelas/${item.id}`} aria-label={`Buka kelas ${item.name}`}
          className={primary + " gap-2 focus-visible:outline-offset-4"}>
          Buka Kelas <RiArrowRightLine aria-hidden size={16} />
        </Link>
      ) : (
        <div className="flex shrink-0 flex-col gap-1.5 lg:items-end">
          <button type="button" disabled className="h-9 rounded-lg bg-slate-100 px-4 text-[13px] font-semibold text-slate-500">Buka Kelas</button>
          <span className="text-xs text-muted-foreground">Kelas nonaktif tidak dapat dibuka.</span>
        </div>
      )}
    </li>
  );
}
