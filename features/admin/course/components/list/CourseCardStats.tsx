import { RiGroupLine, RiStarFill } from "@remixicon/react";
import type { CourseData } from "../../types";

export function CourseCardStats({ course }: { course: CourseData }) {
  if (course.student_count == null && course.rating == null) return null;
  return (
    <div className="flex flex-wrap items-center gap-4 text-[13px] text-muted-foreground">
      {course.student_count != null && (
        <span className="inline-flex items-center gap-1">
          <RiGroupLine size={16} aria-hidden />{course.student_count} mahasiswa
        </span>
      )}
      {course.rating != null && (
        <span className="inline-flex items-center gap-1 font-semibold text-ink">
          <RiStarFill size={15} className="text-amber-500" aria-hidden /><span className="sr-only">Rating </span>{course.rating}
        </span>
      )}
    </div>
  );
}
