import Link from "next/link";
import { toToolsList } from "../../utils/courseList";
import type { CourseData } from "../../types";
import { CourseCardActions } from "./CourseCardActions";
import { CourseCardStats } from "./CourseCardStats";
import { CourseImageThumbnail } from "./CourseImageThumbnail";

interface CourseCardProps {
  course: CourseData;
  previewHref: string;
  onOpenSection: (url: string) => void;
  onDelete: (id: number, title: string) => void;
}

export function CourseCard({ course, previewHref, onOpenSection, onDelete }: CourseCardProps) {
  const toolsList = toToolsList(course.tools);

  return (
    <div
      className="group bg-white rounded-2xl border border-slate-200/90 shadow-[0_2px_10px_rgba(0,0,0,0.03)] hover:shadow-[0_12px_28px_rgba(0,0,0,0.08)] hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between overflow-hidden"
    >
      <div>
        {/* Image Banner */}
        <div className="p-4 pb-0">
          <div className="relative w-full h-[200px] rounded-xl overflow-hidden bg-slate-100 flex-shrink-0">
            <CourseImageThumbnail src={course.image} alt={course.title} />
          </div>
        </div>

        {/* Card Body */}
        <div className="p-4 pt-3 flex flex-col gap-1.5">

          {/* Course Title */}
          <Link
            href={`kursus/${course.id}`}
            className="text-[15px] sm:text-[16px] font-semibold text-slate-900 leading-snug line-clamp-2 mt-0.5 group-hover:text-blue-700 transition-colors"
            title={course.title}
          >
            {course.title}
          </Link>

          <CourseCardStats course={course} />

          {/* Tools / Tag Pills */}
          {toolsList.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-2">
              {toolsList.slice(0, 5).map((tool, tIdx) => (
                <span
                  key={tIdx}
                  className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-sky-50 text-blue-600 border border-sky-100"
                >
                  {tool}
                </span>
              ))}
              {toolsList.length > 5 && (
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-sky-50/70 text-blue-500 border border-sky-100">
                  +{toolsList.length - 5}
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Footer Action Buttons */}
      <CourseCardActions course={course} previewHref={previewHref} onOpenSection={onOpenSection} onDelete={onDelete} />
    </div>
  );
}
