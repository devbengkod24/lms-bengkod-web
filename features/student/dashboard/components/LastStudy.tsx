import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { RiArrowRightLine, RiBookOpenLine } from "@remixicon/react";
import { withCourseClassroom } from "@/app/lib/classroom";
import { ShowAll } from "./ShowAll";

export interface LastStudyItem {
  id: number;
  title: string;
  image?: string | null;
  background_image?: string | null;
  read_count: number;
  total_articles: number;
  last_sub_section_id: number | null;
  last_sub_section_title: string | null;
  classroom_id: number | null;
}

function CourseImage({ course }: { course: LastStudyItem }) {
  const [attempt, setAttempt] = useState(0);
  const sources = [course.image, course.background_image].filter((value): value is string =>
    !!value && /^(https?:\/\/|\/(?!\/))/.test(value));
  return (
    <Image src={sources[attempt] ?? "/img/kursus-image-1.png"} alt="" unoptimized width={164} height={108}
      onError={() => { if (attempt < sources.length) setAttempt(attempt + 1); }}
      className="aspect-[3/2] w-20 shrink-0 rounded-lg bg-navy50 object-cover sm:w-32 2xl:w-40" />
  );
}

export function LastStudy({ courses }: { courses: LastStudyItem[] }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <section className="rounded-xl border border-line bg-surface px-4 sm:px-5">
      <div className="flex min-h-14 flex-wrap items-center justify-between gap-x-2 border-b border-line py-2">
        <h2 className="!text-base font-semibold text-ink">Lanjutkan Belajar</h2>
        {courses.length > 2 && <ShowAll label="kursus" expanded={expanded} toggle={() => setExpanded(!expanded)} count={courses.length} />}
      </div>
      {!courses.length && (
        <div className="flex flex-wrap items-center gap-3 py-6">
          <RiBookOpenLine aria-hidden="true" className="size-11 rounded-xl bg-navy50 p-2.5 text-navy800" />
          <div className="min-w-0 flex-[1_1_13rem]">
            <p className="!text-sm font-semibold text-ink">Belum ada kursus yang sedang dipelajari.</p>
            <p className="mt-1 !text-sm text-muted-foreground">Materi terakhir yang Anda buka akan muncul di sini.</p>
          </div>
          <Link href="/dashboard/student/learning-path" className="inline-flex h-10 items-center rounded-lg bg-navy800 px-4 text-sm font-semibold text-white hover:bg-navy700">Jelajahi Learning Path</Link>
        </div>
      )}
      <div className="divide-y divide-line">
        {(expanded ? courses : courses.slice(0, 2)).map(course => {
          const percent = course.total_articles ? Math.min(100, Math.max(0, Math.round(course.read_count * 100 / course.total_articles))) : 0;
          const href = withCourseClassroom(`/kursus/${course.id}/sub-section/${course.last_sub_section_id || 1}`, { classroomId: course.classroom_id });
          return (
            <article key={course.id} className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-3 py-4">
              <CourseImage key={course.image} course={course} />
              <div className="min-w-0 [overflow-wrap:anywhere]">
                <h3 className="!text-base font-semibold leading-6 text-ink">{course.title}</h3>
                <p className="mt-1 !text-sm text-muted-foreground">{course.last_sub_section_title || "Mulai pelajari kursus"}</p>
              </div>
              <div className="col-span-2 flex items-center gap-3 sm:gap-6">
                <div className="min-w-0 flex-1">
                  <div className="mb-1.5 flex flex-wrap justify-between gap-1 text-xs text-muted-foreground">
                    <span>{course.read_count} dari {course.total_articles} artikel selesai</span>
                    <strong className="text-navy800">{percent}%</strong>
                  </div>
                  <div role="progressbar" aria-label={`Progres ${course.title}`} aria-valuenow={percent} className="h-1.5 overflow-hidden rounded-full bg-navy100">
                    <div className="h-full rounded-full bg-navy800" style={{ width: `${percent}%` }} />
                  </div>
                </div>
                <a href={href} target="_blank" rel="noopener noreferrer" data-student-action
                  className="inline-flex h-10 shrink-0 items-center gap-2 rounded-lg bg-navy800 px-3 text-sm font-semibold text-white hover:bg-navy700">
                  Lanjutkan <RiArrowRightLine aria-hidden="true" className="size-4" />
                </a>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
