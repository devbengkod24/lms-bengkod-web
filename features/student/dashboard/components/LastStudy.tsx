import Cookies from "js-cookie";
import { RiArrowRightLine, RiTerminalBoxLine } from "@remixicon/react";

export interface LastStudyItem {
  id: number;
  title: string;
  read_count: number;
  total_articles: number;
  last_sub_section_id: number | null;
  last_sub_section_title: string | null;
  classroom_id: number | null;
}

export function LastStudy({ courses }: { courses: LastStudyItem[] }) {
  if (!courses.length) {
    return (
      <section className="rounded-xl border border-line bg-surface p-5">
        <h2 className="text-base font-semibold text-ink">Lanjutkan Belajar</h2>
        <p className="mt-2 text-sm text-muted-foreground">Belum ada kursus yang sedang dipelajari.</p>
      </section>
    );
  }

  return (
    <div className="space-y-4">
      {courses.slice(0, 4).map((course, index) => {
        const percent = course.total_articles ? Math.min(100, Math.max(0, Math.round(course.read_count * 100 / course.total_articles))) : 0;
        const href = course.last_sub_section_id
          ? `/kursus/${course.id}/sub-section/${course.last_sub_section_id}`
          : `/kursus/${course.id}`;
        return (
          <section key={`${course.id}-${index}`} className="space-y-3 rounded-xl border border-line bg-surface p-5">
            <div className="flex items-center gap-3">
              <RiTerminalBoxLine aria-hidden="true" className="size-10 shrink-0 rounded-lg bg-navy50 p-2 text-navy800" />
              <div className="min-w-0 flex-1">
                <h2 className="text-base font-semibold text-ink">{course.title}</h2>
                <p className="text-xs text-muted-foreground">{course.read_count} dari {course.total_articles} artikel selesai</p>
              </div>
              <span className="font-semibold text-navy800">{percent}%</span>
            </div>
            <div role="progressbar" aria-label={`Progres ${course.title}`} aria-valuenow={percent} className="h-2 overflow-hidden rounded-full bg-navy100">
              <div className="h-full rounded-full bg-navy800" style={{ width: `${percent}%` }} />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-muted-foreground">{course.last_sub_section_title ?? "Mulai pelajari kursus"}</p>
              <a href={href} target="_blank" rel="noopener noreferrer"
                onClick={() => {
                  if (course.classroom_id) Cookies.set("current_classroom_id", String(course.classroom_id), { path: "/" });
                }}
                data-student-action
                className="inline-flex h-[34px] min-w-28 items-center justify-center gap-2 rounded-lg bg-navy800 px-3 text-[12.5px] font-semibold text-white hover:bg-navy700"
              >
                Lanjutkan <RiArrowRightLine aria-hidden="true" className="size-4" />
              </a>
            </div>
          </section>
        );
      })}
    </div>
  );
}
