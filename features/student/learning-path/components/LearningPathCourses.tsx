import { RiArrowRightLine, RiLockLine } from "@remixicon/react";
import type { PivotCourseResponse } from "@/app/interface/LearningPath";
import { LearningPathCover } from "./LearningPathCover";

interface CourseListProps {
  courses: PivotCourseResponse[];
  enrolled: boolean;
  openCourse: (id: number, article?: number | null) => Promise<void>;
}

export function LearningPathCourses({ courses, enrolled, openCourse }: CourseListProps) {
  return (
    <section aria-labelledby="path-courses" className="rounded-xl border border-line bg-surface px-4 sm:px-6">
      <h2 id="path-courses" className="flex items-center gap-2 border-b border-line py-4 !text-base font-semibold text-ink">
        Daftar Kursus
        <span className="rounded-full bg-navy50 px-2 py-0.5 text-xs font-medium text-navy800">{courses.length}</span>
      </h2>
      {!courses.length && <p className="py-8 text-center !text-sm text-muted-foreground">Belum ada kursus pada jalur ini.</p>}
      <ol className="divide-y divide-line">
        {courses.map(({ id, course, title, background_image }) => {
          const name = course?.title || title;
          const progress = course?.course_progress ?? 0;
          const available = enrolled && course?.id;
          return (
            <li key={id} className="grid min-w-0 items-center gap-4 py-5 sm:grid-cols-[9rem_minmax(0,1fr)] xl:grid-cols-[11rem_minmax(0,1fr)_auto] xl:gap-6">
              <LearningPathCover variant="course" name={name} image={course?.image} background={course?.background_image || background_image} />
              <div className="min-w-0 space-y-1.5 [overflow-wrap:anywhere]">
                <h3 className="!text-base font-semibold text-ink">{name}</h3>
                {course?.description && <p className="line-clamp-2 max-w-3xl !text-[13px] leading-5 text-muted-foreground">{course.description}</p>}
                <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-muted-foreground">
                  {course?.level && <span>{course.level}</span>}
                  {course?.total_article != null && <span className={course.level ? "border-l border-line pl-3" : ""}>{course.total_article} materi</span>}
                </div>
                {available ? (
                  <div className="flex max-w-sm items-center gap-3 pt-1">
                    <div role="progressbar" aria-label={`Progres ${name}`} aria-valuenow={progress} className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                      <div className="h-full rounded-full bg-navy800" style={{ width: `${progress}%` }} />
                    </div>
                    <span className="text-xs font-medium tabular-nums text-navy800">{progress}%</span>
                  </div>
                ) : null}
              </div>
              <div className="justify-self-end sm:col-start-2 xl:col-start-3">
                {available ? (
                  <button type="button" className="inline-flex min-h-10 items-center gap-2 rounded-lg px-3 text-sm font-semibold text-navy800 hover:bg-navy50 focus-visible:ring-2 focus-visible:ring-navy700"
                    onClick={() => { void openCourse(course.id, course.last_article_id); }}>
                    Buka Kursus <RiArrowRightLine className="size-4" aria-hidden />
                  </button>
                ) : <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground"><RiLockLine className="size-4" aria-hidden /> Terkunci</span>}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
