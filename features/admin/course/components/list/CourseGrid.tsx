import { coursePreviewHref } from "../../utils/courseList";
import type { CourseData, PreviewSubSectionIds } from "../../types";
import { CourseCard } from "./CourseCard";

interface CourseGridProps {
  searching: boolean;
  courses: CourseData[];
  previewIds: PreviewSubSectionIds;
  onOpenSection: (url: string) => void;
  onDelete: (id: number, title: string) => void;
}

export function CourseGrid({ courses, searching, previewIds, onOpenSection, onDelete }: CourseGridProps) {
  if (!courses.length) {
    return (
      <p role="status" className="rounded-xl border border-line bg-white px-6 py-16 text-center !text-sm text-muted-foreground">
        {searching ? "Tidak ada kursus yang cocok. Coba judul lain." : "Belum ada kursus. Pilih Tambah Kursus untuk membuat kursus pertama."}
      </p>
    );
  }

  return (
    <section id="kursus" aria-label="Katalog kursus" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {courses.map(course => (
        <CourseCard key={course.id} course={course} previewHref={coursePreviewHref(course, previewIds)}
          onOpenSection={onOpenSection} onDelete={onDelete} />
      ))}
    </section>
  );
}
