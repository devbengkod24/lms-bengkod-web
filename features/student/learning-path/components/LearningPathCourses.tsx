import { RiArrowRightLine, RiFileList3Line, RiLockLine } from "@remixicon/react";
import type { PivotCourseResponse } from "@/app/interface/LearningPath";
import { Button } from "@/features/shared/ui";
import { LearningPathCover } from "./LearningPathCover";

interface CourseListProps {
  courses: PivotCourseResponse[];
  enrolled: boolean;
  openCourse: (id: number, article?: number | null) => Promise<void>;
}

export function LearningPathCourses({ courses, enrolled, openCourse }: CourseListProps) {
  return (
    <section aria-labelledby="path-courses" className="rounded-2xl border border-line bg-surface p-4 sm:p-7">
      <h2 id="path-courses" className="!text-lg font-semibold text-ink">Daftar Kursus dalam Alur Pembelajaran Ini</h2>
      {courses.length === 0 ? (
        <p className="mt-2 !text-sm text-muted-foreground">Belum ada kursus pada jalur ini.</p>
      ) : (
        <p className="mt-1 !text-sm text-muted-foreground">
          Terdapat {courses.length} kursus berurutan dalam alur pembelajaran ini.
        </p>
      )}
      <ol className="mt-5 space-y-4 empty:hidden">
        {courses.map((item, index) => {
          const { id, course, title, background_image } = item;
          const name = course?.title || title;
          const description = course?.description || item.short_description || item.description;
          const progress = Math.min(100, Math.max(0, Number(course?.course_progress) || 0));
          const available = Boolean(course?.id && (enrolled || item.is_enrolled_by_path));

          return (
            <li key={id} className="grid min-w-0 items-center gap-4 rounded-xl border border-line p-4 sm:grid-cols-[9rem_minmax(0,1fr)] xl:grid-cols-[10rem_minmax(0,1fr)_auto]">
              <div className="relative min-w-0 sm:self-start">
                <LearningPathCover variant="course" name={name} image={course?.image} background={course?.background_image || background_image} />
                <span className="absolute left-2 top-2 rounded-md bg-ink px-2 py-1 text-[11px] font-semibold leading-none text-white">
                  Kursus {index + 1}
                </span>
              </div>
              <div className="min-w-0 space-y-1.5 [overflow-wrap:anywhere]">
                <h3 className="!text-base font-semibold leading-snug text-ink">{name}</h3>
                {description && <p className="line-clamp-2 !text-[13px] leading-5 text-muted-foreground">{description}</p>}
                <div className="flex flex-wrap items-center gap-3 pt-1 text-xs font-medium text-muted-foreground">
                  {course?.total_article != null && (
                    <span className="inline-flex items-center gap-1">
                      <RiFileList3Line className="size-4 shrink-0" aria-hidden /> {course.total_article} Modul
                    </span>
                  )}
                  {course?.level && <span className="rounded-md bg-navy50 px-2 py-0.5 text-navy800">{course.level}</span>}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-3 sm:col-start-2 xl:col-start-3">
                {available ? (
                  <>
                    <span className="text-xs font-semibold tabular-nums text-navy800">{progress}% Selesai</span>
                    <Button type="button" className="h-10 rounded-lg bg-navy800 px-3 font-semibold shadow-none hover:bg-navy700"
                      aria-label={`Buka Kursus ${name}`} onClick={() => { void openCourse(course.id, course.last_article_id); }}>
                      Buka Kursus <RiArrowRightLine aria-hidden />
                    </Button>
                  </>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
                    <RiLockLine className="size-4" aria-hidden /> Terkunci
                  </span>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
