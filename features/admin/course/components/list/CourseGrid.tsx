import { coursePreviewHref } from "../../utils/courseList";
import type { CourseData, PreviewSubSectionIds } from "../../types";
import { CourseCard } from "./CourseCard";

interface CourseGridProps {
  courses: CourseData[];
  previewIds: PreviewSubSectionIds;
  onOpenSection: (url: string) => void;
  onDelete: (id: number, title: string) => void;
}

export function CourseGrid({ courses, previewIds, onOpenSection, onDelete }: CourseGridProps) {
  return (
    <section
      id="kursus"
      aria-label="Kursus Bengkel Koding"
      className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
    >
      {courses && courses.length > 0 ? (
        courses.map((course, index) => (
          <CourseCard
            key={course.id || index}
            course={course}
            previewHref={coursePreviewHref(course, previewIds)}
            onOpenSection={onOpenSection}
            onDelete={onDelete}
          />
        ))
      ) : (
        <div className="w-full mx-auto col-span-1 sm:col-span-2 lg:col-span-3 text-center py-16 bg-white rounded-2xl border border-slate-200/80 shadow-sm">
          <div className="w-14 h-14 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center text-[#1E3A8A] mx-auto mb-3">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <circle cx="11" cy="11" r="8" />
              <path d="M21 21l-4.35-4.35" />
            </svg>
          </div>
          <h3 className="text-base font-semibold text-slate-800">Kursus Tidak Ditemukan</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            Tidak ada kursus yang cocok dengan pencarian atau filter yang dipilih.
          </p>
        </div>
      )}
    </section>
  );
}
