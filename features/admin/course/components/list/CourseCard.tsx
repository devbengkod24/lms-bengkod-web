import Link from "next/link";
import { toToolsList } from "../../utils/courseList";
import type { CourseData } from "../../types";
import { CourseCardActions } from "./CourseCardActions";
import { CourseCardStats } from "./CourseCardStats";
import { CourseImageThumbnail } from "./CourseImageThumbnail";

interface CourseCardProps {
  course: CourseData;
  previewHref: string | null;
  onOpenSection: (url: string) => void;
  onDelete: (id: number, title: string) => void;
}

export function CourseCard({ course, previewHref, onOpenSection, onDelete }: CourseCardProps) {
  const toolsList = toToolsList(course.tools);

  return (
    <article className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-line bg-white">
      <div className="relative h-32 border-b border-line bg-navy50">
        <CourseImageThumbnail src={course.image} />
      </div>
      <div className="flex flex-1 flex-col items-start gap-2 break-words p-4">
        {course.level && (
          <span className={`max-w-full rounded-md px-2 py-1 text-xs font-semibold ${course.level === "Pemula" ? "bg-navy50 text-navy800" : "bg-slate-100 text-text"}`}>
            {course.level}
          </span>
        )}
        <h2 className="max-w-full !text-base font-bold leading-6">
          <Link href={`kursus/${course.id}`} className="hover:text-navy700 focus-visible:ring-2 focus-visible:ring-navy700">{course.title}</Link>
        </h2>
        <CourseCardStats course={course} />
        {toolsList.length > 0 && (
          <div className="flex max-w-full flex-wrap gap-1.5 text-xs text-muted-foreground">
            {toolsList.slice(0, 5).map((tool, index) => (
              <span key={index} className="max-w-full rounded-md bg-slate-100 px-2 py-1">{tool}</span>
            ))}
            {toolsList.length > 5 && <span className="rounded-md bg-slate-100 px-2 py-1">+{toolsList.length - 5}</span>}
          </div>
        )}
      </div>
      <CourseCardActions course={course} previewHref={previewHref} onOpenSection={onOpenSection} onDelete={onDelete} />
    </article>
  );
}
